import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [postText, setPostText] = useState("");
  const [activePage, setActivePage] = useState("Akış");
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        setMessage("Kayıt başarılı! E-postanızı kontrol edin.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Çıkış yaptınız.");
      setActivePage("Akış");
    }
  }

  function createPost(e) {
    e.preventDefault();

    if (!postText.trim()) return;

    const newPost = {
      id: Date.now(),
      text: postText,
      author: user?.email || "ÇEÇEN DASKÜP Üyesi",
      date: new Date().toLocaleString("tr-TR"),
      likes: 0,
    };

    setPosts([newPost, ...posts]);
    setPostText("");
  }

  function likePost(id) {
    setPosts(posts.map(post =>
      post.id === id
        ? { ...post, likes: post.likes + 1 }
        : post
    ));
  }

  const menuItems = [
    { icon: "🏠", name: "Akış" },
    { icon: "👤", name: "Profilim" },
    { icon: "👥", name: "Arkadaşlar" },
    { icon: "📷", name: "Fotoğraflar" },
    { icon: "💬", name: "Mesajlar" },
    { icon: "🔔", name: "Bildirimler" },
    { icon: "🏘️", name: "Köylerimiz" },
  ];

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
          <aside className="social-sidebar">
            <div className="member-info">
              <div className="member-avatar">🐺</div>
              <strong>Üye Hesabım</strong>
              <small>{user.email}</small>
            </div>

            <h3>MENÜ</h3>

            {menuItems.map(item => (
              <button
                key={item.name}
                className={
                  activePage === item.name
                    ? "side-link active"
                    : "side-link"
                }
                onClick={() => setActivePage(item.name)}
              >
                <span>{item.icon}</span>
                {item.name}
              </button>
            ))}

            <button
              className="side-logout"
              onClick={handleLogout}
            >
              🚪 Çıkış Yap
            </button>
          </aside>

          <main className="social-main">
            <div className="social-welcome">
              <h2>Hoş geldin! 🐺</h2>
              <p>
                ÇEÇEN DASKÜP ailesine hoş geldin.
                Birlikte daha güçlüyüz!
              </p>
            </div>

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
                  />

                  <button type="submit">
                    📢 Paylaş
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

                  {posts.map(post => (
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
                        <button onClick={() => likePost(post.id)}>
                          ❤️ Beğen ({post.likes})
                        </button>
                        <button disabled>
                          💬 Yorum
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activePage !== "Akış" && (
              <div className="coming-soon">
                <div>🐺</div>
                <h2>{activePage}</h2>
                <p>
                  Bu bölüm üzerinde çalışıyoruz.
                  Çok yakında burada olacağız!
                </p>
                <button onClick={() => setActivePage("Akış")}>
                  Ana Akışa Dön
                </button>
              </div>
            )}
          </main>

          <aside className="social-right">
            <div className="right-card">
              <h3>🇨🇭 ÇEÇEN DASKÜP</h3>
              <p>
                Köklerimiz Bir, Geleceğimiz Bir.
              </p>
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

        <section id="uyelik" className="auth-section">
          <div className="auth-card">
            <div className="auth-icon">🐺</div>

            <h2>
              {mode === "login" ? "Üye Girişi" : "Aramıza Katıl"}
            </h2>

            <p className="auth-description">
              {mode === "login"
                ? "ÇEÇEN DASKÜP üyelik hesabınıza giriş yapın."
                : "ÇEÇEN DASKÜP ailesine katılın."}
            </p>

            <form onSubmit={handleAuth} className="auth-form">
              <input
                type="email"
                placeholder="E-posta adresiniz"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Şifreniz (en az 6 karakter)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={6}
                required
              />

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
              <p className="auth-message">{message}</p>
            )}

            <div className="auth-switch">
              {mode === "login"
                ? "Henüz üye değil misiniz?"
                : "Zaten hesabınız var mı?"}

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setMessage("");
                }}
              >
                {mode === "login" ? "Üye Ol" : "Giriş Yap"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
