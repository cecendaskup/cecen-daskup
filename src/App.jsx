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
.social-app {
  min-height: 100vh;
  background: #f1f3f0;
  color: #24352b;
}

.social-header {
  background: #173b2b;
  color: white;
  padding: 15px 25px;
}

.social-brand {
  max-width: 1450px;
  margin: auto;
  display: flex;
  align-items: center;
  gap: 18px;
}

.social-brand img {
  width: 75px;
  height: 75px;
  object-fit: contain;
}

.social-brand h1 {
  font-size: 25px;
  letter-spacing: 2px;
}

.social-brand p {
  color: #e8d39a;
  margin-top: 5px;
}

.social-brand .social-flag {
  margin-left: auto;
  width: 95px;
  height: 65px;
}

.social-layout {
  max-width: 1450px;
  margin: 30px auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr) 260px;
  gap: 25px;
  align-items: start;
}

.social-sidebar,
.social-right,
.social-welcome,
.create-post,
.post-card,
.coming-soon {
  background: white;
  border-radius: 14px;
  padding: 22px;
  box-shadow: 0 3px 12px #0000000c;
}

.member-info {
  text-align: center;
  margin-bottom: 25px;
}

.member-avatar,
.post-avatar {
  background: #e8eee8;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.member-avatar {
  width: 65px;
  height: 65px;
  margin: 0 auto 10px;
  font-size: 32px;
}

.member-info small {
  display: block;
  color: #777;
  margin-top: 7px;
  overflow-wrap: anywhere;
}

.social-sidebar h3 {
  font-size: 13px;
  margin-bottom: 15px;
  color: #888;
}

.side-link,
.side-logout {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px;
  border: none;
  background: transparent;
  border-radius: 9px;
  cursor: pointer;
  text-align: left;
  font-size: 15px;
  color: #24352b;
}

.side-link:hover,
.side-link.active {
  background: #e8eee8;
  color: #173b2b;
  font-weight: bold;
}

.side-logout {
  margin-top: 20px;
  color: #a33;
  border-top: 1px solid #eee;
  border-radius: 0;
}

.social-main {
  min-width: 0;
}

.social-welcome {
  margin-bottom: 20px;
}

.social-welcome h2 {
  color: #173b2b;
  margin-bottom: 8px;
}

.social-welcome p {
  color: #777;
}

.create-post {
  margin-bottom: 25px;
}

.create-post h3,
.feed h3 {
  margin-bottom: 15px;
}

.create-post textarea {
  width: 100%;
  min-height: 100px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 10px;
  resize: vertical;
  font: inherit;
}

.create-post button,
.coming-soon button {
  margin-top: 12px;
  padding: 12px 22px;
  background: #173b2b;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.create-post button:hover,
.coming-soon button:hover {
  background: #24583e;
}

.post-card {
  margin-bottom: 18px;
}

.post-author {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.post-avatar {
  width: 45px;
  height: 45px;
  font-size: 23px;
}

.post-author small {
  display: block;
  color: #888;
  margin-top: 5px;
}

.post-card > p {
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.post-actions {
  display: flex;
  gap: 15px;
  border-top: 1px solid #eee;
  margin-top: 20px;
  padding-top: 15px;
}

.post-actions button {
  border: none;
  background: none;
  color: #173b2b;
  cursor: pointer;
}

.post-actions button:disabled {
  color: #999;
  cursor: default;
}

.empty-feed {
  background: white;
  border-radius: 14px;
  padding: 40px 20px;
  text-align: center;
  color: #777;
}

.empty-feed span {
  font-size: 40px;
}

.empty-feed h3 {
  color: #173b2b;
  margin: 12px 0;
}

.right-card {
  padding: 18px 0;
  border-bottom: 1px solid #eee;
}

.right-card:first-child {
  padding-top: 0;
}

.right-card:last-child {
  border: none;
}

.right-card h3 {
  margin-bottom: 10px;
  color: #173b2b;
}

.right-card p {
  color: #777;
  line-height: 1.6;
  font-size: 14px;
}

.coming-soon {
  text-align: center;
  padding: 60px 20px;
}

.coming-soon div {
  font-size: 55px;
  margin-bottom: 15px;
}

.coming-soon p {
  color: #777;
  margin-top: 12px;
}

@media (max-width: 1000px) {
  .social-layout {
    grid-template-columns: 210px minmax(0, 1fr);
  }

  .social-right {
    display: none;
  }
}

@media (max-width: 600px) {
  .social-header {
    padding: 12px;
  }

  .social-brand img {
    width: 48px;
    height: 48px;
  }

  .social-brand h1 {
    font-size: 17px;
  }

  .social-brand p {
    font-size: 11px;
  }

  .social-brand .social-flag {
    width: 55px;
    height: 40px;
  }

  .social-layout {
    display: block;
    padding: 0 12px;
    margin-top: 15px;
  }

  .social-sidebar {
    margin-bottom: 15px;
    padding: 12px;
  }

  .member-info {
    display: none;
  }

  .social-sidebar h3 {
    display: none;
  }

  .side-link {
    display: inline-flex;
    width: auto;
    padding: 10px;
    font-size: 12px;
  }

  .side-logout {
    margin-top: 8px;
  }

  .social-welcome,
  .create-post,
  .post-card {
    padding: 17px;
  }
}
