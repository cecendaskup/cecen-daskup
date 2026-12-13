import { useState } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
        setMessage("Giriş başarılı!");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    setMessage(error ? error.message : "Çıkış yaptınız.");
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
      <p>Çeçen Bozkurt Köyü Dayanışma, Sosyal ve Kültürel Platformu</p>
    </div>

    <img
      src="https://upload.wikimedia.org/wikipedia/commons/1/1a/Flag_of_the_Chechen_Republic_of_Ichkeria.svg"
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
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Şifreniz (en az 6 karakter)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              <button type="submit" disabled={loading} className="auth-submit">
                {loading
                  ? "İşleniyor..."
                  : mode === "login"
                  ? "GİRİŞ YAP"
                  : "ÜYE OL"}
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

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

            <button
              type="button"
              onClick={handleLogout}
              className="logout-button"
            >
              Çıkış Yap
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
