import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function App() {
  // Üyelik ve giriş
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Kullanıcı bilgileri
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");

  // Uygulama durumu
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // Sosyal platform
  const [posts, setPosts] = useState([]);
  const [postText, setPostText] = useState("");
  const [commentTexts, setCommentTexts] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [busyLikes, setBusyLikes] = useState({});
  const [busyComments, setBusyComments] = useState({});
  const [activePage, setActivePage] = useState("Akış");

  const menuItems = [
    { icon: "🏠", name: "Akış" },
    { icon: "👤", name: "Profilim" },
    { icon: "👥", name: "Arkadaşlar" },
    { icon: "📷", name: "Fotoğraflar" },
    { icon: "💬", name: "Mesajlar" },
    { icon: "🔔", name: "Bildirimler" },
    { icon: "🏘️", name: "Köylerimiz" },
  ];

  // Kullanıcı adını belirle
  const getUsername = () => {
    return (
      profile?.username ||
      user?.user_metadata?.username ||
      ""
    );
  };

  const getAuthor = () => {
    const name = getUsername();

    return name
      ? "@" + name
      : "ÇEÇEN DASKÜP Üyesi";
  };

  // Oturum kontrolü
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        setMessage(error.message);
      }

      setUser(data?.session?.user ?? null);
      setAuthReady(true);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Profil bilgilerini getir
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!user) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setMessage(error.message);
        return;
      }

      setProfile(data);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  // Paylaşımları, beğenileri ve yorumları getir
  useEffect(() => {
    let active = true;

    async function loadPosts() {
      if (!user) {
        setPosts([]);
        return;
      }

      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        setMessage(error.message);
        return;
      }

      const postData = data || [];

      if (postData.length === 0) {
        setPosts([]);
        return;
      }

      const postIds = postData.map(post => post.id);

      const [likesResult, commentsResult] = await Promise.all([
        supabase
          .from("likes")
          .select("post_id,user_id")
          .in("post_id", postIds),

        supabase
          .from("comments")
          .select("*")
          .in("post_id", postIds)
          .order("created_at", { ascending: true }),
      ]);

      if (!active) return;

      if (likesResult.error) {
        setMessage(likesResult.error.message);
        return;
      }

      if (commentsResult.error) {
        setMessage(commentsResult.error.message);
        return;
      }

      const likes = likesResult.data || [];
      const comments = commentsResult.data || [];

      // Gönderi ve yorum sahiplerinin kullanıcı adlarını getir
      const authorIds = [
        ...new Set([
          ...postData.map(post => post.user_id),
          ...comments.map(comment => comment.user_id),
        ]),
      ].filter(Boolean);

      const { data: authorProfiles, error: authorError } =
        await supabase
          .from("profiles")
          .select("id, username")
          .in("id", authorIds);

      if (!active) return;

      if (authorError) {
        setMessage(authorError.message);
        return;
      }

      const profileMap = new Map(
        (authorProfiles || []).map(p => [
          p.id,
          p.username,
        ])
      );

      // E-posta yerine kullanıcı adını göster
      const displayAuthor = (userId, oldAuthor) => {
        const name =
          profileMap.get(userId) ||
          (userId === user.id ? getUsername() : "");

        if (name) {
          return "@" + name;
        }

        // Eski kayıtlarda e-posta varsa gösterme
        if (
          oldAuthor &&
          !oldAuthor.includes("@")
        ) {
          return oldAuthor;
        }

        return "ÇEÇEN DASKÜP Üyesi";
      };

      const formattedPosts = postData.map(post => ({
        id: post.id,
        text: post.content,
        user_id: post.user_id,

        author: displayAuthor(
          post.user_id,
          post.author
        ),

        date: new Date(post.created_at).toLocaleString("tr-TR"),

        likes: likes.filter(
          like => like.post_id === post.id
        ).length,

        liked: likes.some(
          like =>
            like.post_id === post.id &&
            like.user_id === user.id
        ),

        comments: comments
          .filter(comment => comment.post_id === post.id)
          .map(comment => ({
            ...comment,
            author: displayAuthor(
              comment.user_id,
              comment.author
            ),
          })),
      }));

      setPosts(formattedPosts);
    }

    loadPosts();

    return () => {
      active = false;
    };
  }, [user, profile]);

  // Üye olma ve giriş yapma
  async function handleAuth(e) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const cleanEmail = email.trim();

      if (mode === "register") {
        const cleanUsername = username.trim().toLowerCase();

        if (!firstName.trim() || !lastName.trim()) {
          throw new Error("Ad ve soyad alanlarını doldurun.");
        }

        if (password !== confirmPassword) {
          throw new Error("Girdiğiniz şifreler eşleşmiyor!");
        }

        if (password.length < 6) {
          throw new Error("Şifreniz en az 6 karakter olmalıdır.");
        }

        if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
          throw new Error(
            "Kullanıcı adı 3-20 karakter olmalı. İngilizce harf, rakam ve alt çizgi kullanın."
          );
        }

        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,

          options: {
            data: {
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              username: cleanUsername,
              display_name:
                `${firstName.trim()} ${lastName.trim()}`,
            },
          },
        });

        if (error) throw error;

        setMessage(
          "Kayıt başarılı! E-posta adresinize gönderilen doğrulama bağlantısını kontrol edin."
        );

        setPassword("");
        setConfirmPassword("");

      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;
      }

    } catch (error) {
      const errorText = error.message?.toLowerCase() || "";

      if (
        errorText.includes("duplicate") ||
        errorText.includes("unique") ||
        errorText.includes("already exists")
      ) {
        setMessage("Bu kullanıcı adı veya e-posta zaten kullanılıyor.");
      } else {
        setMessage(error.message || "Bir hata oluştu.");
      }

    } finally {
      setLoading(false);
    }
  }

  // Çıkış yap
  async function handleLogout() {
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      setActivePage("Akış");
      setPosts([]);
      setProfile(null);
      setMessage("");
    }

    setLoading(false);
  }

  // Yeni paylaşım oluştur
  async function createPost(e) {
    e.preventDefault();

    if (!postText.trim() || !user || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const { data, error } = await supabase
        .from("posts")
        .insert({
          user_id: user.id,
          author: getAuthor(),
          content: postText.trim(),
        })
        .select()
        .single();

      if (error) throw error;

      const newPost = {
        id: data.id,
        user_id: data.user_id,
        text: data.content,
        author: data.author,
        date: new Date(data.created_at).toLocaleString("tr-TR"),
        likes: 0,
        liked: false,
        comments: [],
      };

      setPosts(prev => [newPost, ...prev]);
      setPostText("");
      setMessage("Paylaşımın başarıyla yayınlandı!");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Beğen ve beğeniyi geri çek
  async function likePost(postId) {
    if (!user || busyLikes[postId]) return;

    setBusyLikes(prev => ({
      ...prev,
      [postId]: true,
    }));

    try {
      const { data: existingLike, error: checkError } =
        await supabase
          .from("likes")
          .select("post_id,user_id")
          .eq("post_id", postId)
          .eq("user_id", user.id)
          .maybeSingle();

      if (checkError) throw checkError;

      if (existingLike) {
        const { error } = await supabase
          .from("likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", user.id);

        if (error) throw error;

      } else {
        const { error } = await supabase
          .from("likes")
          .insert({
            post_id: postId,
            user_id: user.id,
          });

        if (error) throw error;
      }

      const { data: likes, error: likesError } = await supabase
        .from("likes")
        .select("post_id,user_id")
        .eq("post_id", postId);

      if (likesError) throw likesError;

      setPosts(prev =>
        prev.map(post =>
          post.id === postId
            ? {
                ...post,
                likes: likes.length,
                liked: likes.some(
                  like => like.user_id === user.id
                ),
              }
            : post
        )
      );

    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyLikes(prev => ({
        ...prev,
        [postId]: false,
      }));
    }
  }

  // Yorum ekle
  async function addComment(postId) {
    const content = commentTexts[postId]?.trim();

    if (!content || !user || busyComments[postId]) return;

    setBusyComments(prev => ({
      ...prev,
      [postId]: true,
    }));

    try {
      const { data, error } = await supabase
        .from("comments")
        .insert({
          post_id: postId,
          user_id: user.id,
          author: getAuthor(),
          content,
        })
        .select()
        .single();

      if (error) throw error;

      setPosts(prev =>
        prev.map(post =>
          post.id === postId
            ? {
                ...post,
                comments: [...post.comments, data],
              }
            : post
        )
      );

      setCommentTexts(prev => ({
        ...prev,
        [postId]: "",
      }));

      setMessage("Yorumun başarıyla gönderildi.");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyComments(prev => ({
        ...prev,
        [postId]: false,
      }));
    }
  }

  // Paylaşım kartı
  function renderPost(post) {
    return (
      <article className="post-card" key={post.id}>

        <div className="post-author">
          <div className="post-avatar">🐺</div>

          <div>
            <strong>{post.author}</strong>
            <small>{post.date}</small>
          </div>
        </div>

        <p>{post.text}</p>

        <div className="post-actions">

          <button
            type="button"
            onClick={() => likePost(post.id)}
            disabled={!!busyLikes[post.id]}
          >
            {post.liked
              ? "❤️ Beğeniyi Geri Çek"
              : "🤍 Beğen"}
            {" "}({post.likes})
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenComments(prev => ({
                ...prev,
                [post.id]: !prev[post.id],
              }))
            }
          >
            💬 Yorum ({post.comments.length})
          </button>

        </div>

        {openComments[post.id] && (
          <div className="comments-section">

            <div className="comments-list">
              {post.comments.map(comment => (
                <div
                  key={comment.id}
                  className="comment-item"
                >
                  <strong>{comment.author}</strong>
                  <p>{comment.content}</p>
                </div>
              ))}

              {post.comments.length === 0 && (
                <p>Henüz yorum yapılmamış.</p>
              )}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                addComment(post.id);
              }}
            >
              <input
                type="text"
                placeholder="Yorumunu yaz..."
                value={commentTexts[post.id] || ""}
                onChange={e =>
                  setCommentTexts(prev => ({
                    ...prev,
                    [post.id]: e.target.value,
                  }))
                }
                required
              />

              <button
                type="submit"
                disabled={
                  !commentTexts[post.id]?.trim() ||
                  !!busyComments[post.id]
                }
              >
                {busyComments[post.id]
                  ? "Gönderiliyor..."
                  : "Gönder"}
              </button>
            </form>

          </div>
        )}

      </article>
    );
  }

  // Oturum kontrolü tamamlanana kadar bekle
  if (!authReady) {
    return (
      <div className="auth-card">
        <h2>ÇEÇEN DASKÜP</h2>
        <p>Yükleniyor...</p>
      </div>
    );
  }

  // Giriş yapmış kullanıcı ekranı
  if (user) {
    return (
      <div className="social-app">

        <header className="social-header">

          <div className="social-brand">
            <img
              src="/cecen-logo.png.png"
              alt="ÇEÇEN DASKÜP"
            />

            <div>
              <h1>ÇEÇEN DASKÜP</h1>
              <p>Sosyal Platform</p>
            </div>

            <img
              className="social-flag"
              src="/cecen%20bayrak.jpeg"
              alt="Çeçenistan bayrağı"
            />
          </div>

        </header>

        <div className="social-layout">

          {/* SOL MENÜ */}
          <aside className="social-sidebar">

            <div className="member-info">

              <div className="member-avatar">🐺</div>

              <strong>
                {profile?.first_name ||
                  user.user_metadata?.first_name ||
                  "Üye"}{" "}

                {profile?.last_name ||
                  user.user_metadata?.last_name ||
                  ""}
              </strong>

              <small>
                @{getUsername() || "üye"}
              </small>

              <small>{user.email}</small>

            </div>

            <h3>MENÜ</h3>

            {menuItems.map(item => (
              <button
                key={item.name}
                type="button"
                className={
                  activePage === item.name
                    ? "side-link active"
                    : "side-link"
                }
                onClick={() => {
                  setActivePage(item.name);
                  setMessage("");
                }}
              >
                <span>{item.icon}</span>
                {item.name}
              </button>
            ))}

            <button
              type="button"
              className="side-logout"
              onClick={handleLogout}
              disabled={loading}
            >
              🚪 Çıkış Yap
            </button>

          </aside>

          {/* ANA İÇERİK */}
          <main className="social-main">

            <div className="social-welcome">

              <h2>
                Hoş geldin,{" "}
                {profile?.first_name ||
                  user.user_metadata?.first_name ||
                  "ÇEÇEN DASKÜP üyesi"}! 🐺
              </h2>

              <p>
                ÇEÇEN DASKÜP ailesine hoş geldin.
                Birlikte daha güçlüyüz!
              </p>

            </div>

            {/* AKIŞ */}
            {activePage === "Akış" && (
              <>

                <form
                  className="create-post"
                  onSubmit={createPost}
                >

                  <h3>Bir paylaşım yap</h3>

                  <textarea
                    placeholder="Aklından neler geçiyor?"
                    value={postText}
                    onChange={e => setPostText(e.target.value)}
                    required
                  />

                  <button
                    type="submit"
                    disabled={loading || !postText.trim()}
                  >
                    {loading
                      ? "Paylaşılıyor..."
                      : "📢 Paylaş"}
                  </button>

                </form>

                <div className="feed">

                  <h3>Topluluk Paylaşımları</h3>

                  {posts.length === 0 && (
                    <div className="empty-feed">
                      <span>🐺</span>

                      <h3>İlk paylaşımı sen yap!</h3>

                      <p>
                        ÇEÇEN DASKÜP topluluğunda
                        paylaşımını bekliyoruz.
                      </p>
                    </div>
                  )}

                  {posts.map(renderPost)}

                </div>

              </>
            )}

            {/* PROFİLİM */}
            {activePage === "Profilim" && (
              <div className="profile-page">

                <div className="coming-soon">

                  <div>🐺</div>

                  <h2>Profilim</h2>

                  <p>
                    Ad: {profile?.first_name ||
                      user.user_metadata?.first_name}
                  </p>

                  <p>
                    Soyad: {profile?.last_name ||
                      user.user_metadata?.last_name}
                  </p>

                  <p>
                    Kullanıcı adı: @{getUsername()}
                  </p>

                  <p>
                    E-posta: {user.email}
                  </p>

                </div>

                <div className="feed">

                  <h3>📢 Paylaşımlarım</h3>

                  {posts.filter(
                    post => post.user_id === user.id
                  ).length === 0 ? (
                    <p>Henüz bir paylaşım yapmadınız.</p>
                  ) : (
                    posts
                      .filter(post => post.user_id === user.id)
                      .map(renderPost)
                  )}

                </div>

              </div>
            )}

            {/* DİĞER MENÜLER */}
            {activePage !== "Akış" &&
              activePage !== "Profilim" && (
                <div className="coming-soon">

                  <div>🐺</div>

                  <h2>{activePage}</h2>

                  <p>
                    Bu bölüm üzerinde çalışıyoruz.
                    Çok yakında burada olacağız!
                  </p>

                  <button
                    type="button"
                    onClick={() => setActivePage("Akış")}
                  >
                    Ana Akışa Dön
                  </button>

                </div>
              )}

            {message && (
              <p className="auth-message">
                {message}
              </p>
            )}

          </main>

          {/* SAĞ BİLGİ ALANI */}
          <aside className="social-right">

            <div className="right-card">
              <h3>ÇEÇEN DASKÜP</h3>
              <p>Köklerimiz Bir, Geleceğimiz Bir.</p>
            </div>

            <div className="right-card">
              <h3>📢 Duyurular</h3>
              <p>Yakında yeni duyurular burada olacak.</p>
            </div>

            <div className="right-card">
              <h3>🤝 Topluluğumuz</h3>
              <p>
                Türkiye'deki tüm Çeçenleri bir araya getiriyoruz.
              </p>
            </div>

          </aside>

        </div>

      </div>
    );
  }

  // Giriş yapmamış kullanıcı ekranı
  return (
    <div>

      <header>

        <div className="site-brand">

          <img
            src="/cecen-logo.png.png"
            alt="ÇEÇEN DASKÜP Bozkurt Logosu"
            className="site-logo"
          />

          <div className="site-title">

            <h1>ÇEÇEN DASKÜP</h1>

            <p>
              Çeçen Bozkurt Köyü Dayanışma,
              Sosyal ve Kültürel Platformu
            </p>

          </div>

          <img
            src="/cecen%20bayrak.jpeg"
            alt="Çeçenistan bayrağı"
            className="chechen-flag"
          />

        </div>

        <nav>
          <a href="#anasayfa">Ana Sayfa</a>
          <a href="#hakkimizda">Hakkımızda</a>
          <a href="#kultur">Kültürümüz</a>
          <a href="#galeri">Galeri</a>
          <a href="#iletisim">İletişim</a>
          <a href="#uyelik">Üye Girişi</a>
        </nav>

      </header>

      <main>

        <section id="anasayfa">

          <h2>Birlikte Daha Güçlüyüz</h2>

          <p>
            Çeçen DASKÜP'e hoş geldiniz.
            Kültürümüzü yaşatmak ve dayanışmamızı
            güçlendirmek için buradayız.
          </p>

        </section>

        {/* ÜYELİK */}
        <section id="uyelik" className="auth-section">

          <div className="auth-card">

            <div className="auth-icon">🐺</div>

            <h2>
              {mode === "login"
                ? "Üye Girişi"
                : "Aramıza Katıl"}
            </h2>

            <p className="auth-description">
              {mode === "login"
                ? "ÇEÇEN DASKÜP üyelik hesabınıza giriş yapın."
                : "ÇEÇEN DASKÜP ailesine katılın."}
            </p>

            <form
              onSubmit={handleAuth}
              className="auth-form"
            >

              {mode === "register" && (
                <>

                  <input
                    type="text"
                    placeholder="Adınız"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    required
                  />

                  <input
                    type="text"
                    placeholder="Soyadınız"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    required
                  />

                  <input
                    type="text"
                    placeholder="Kullanıcı adı (3-20 karakter)"
                    value={username}
                    onChange={e =>
                      setUsername(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9_]/g, "")
                      )
                    }
                    minLength={3}
                    maxLength={20}
                    required
                  />

                  <small>
                    Kullanıcı adınız size özel olacaktır.
                    İngilizce harf, rakam ve alt çizgi kullanabilirsiniz.
                  </small>

                </>
              )}

              <input
                type="email"
                placeholder="E-posta adresiniz"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              {/* ŞİFRE */}
              <div className="password-field">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Şifreniz (en az 6 karakter)"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(prev => !prev)
                  }
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>

              </div>

              {/* ŞİFRE TEKRARI */}
              {mode === "register" && (
                <div className="password-field">

                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Şifrenizi tekrar girin"
                    value={confirmPassword}
                    onChange={e =>
                      setConfirmPassword(e.target.value)
                    }
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(prev => !prev)
                    }
                  >
                    {showConfirmPassword ? "🙈" : "👁️"}
                  </button>

                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="auth-submit"
              >
                {loading
                  ? "İşleniyor..."
                  : mode === "login"
                    ? "GİRİŞ YAP"
                    : "ÜYE OL"}
              </button>

            </form>

            {message && (
              <p className="auth-message">
                {message}
              </p>
            )}

            <div className="auth-switch">

              {mode === "login"
                ? "Henüz üye değil misiniz?"
                : "Zaten hesabınız var mı?"}

              <button
                type="button"
                onClick={() => {
                  setMode(prev =>
                    prev === "login" ? "register" : "login"
                  );

                  setMessage("");
                  setPassword("");
                  setConfirmPassword("");
                }}
              >
                {mode === "login"
                  ? "Üye Ol"
                  : "Giriş Yap"}
              </button>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}
