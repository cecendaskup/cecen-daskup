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
    await supabase.auth.signOut();
    setMessage("Çıkış yaptınız.");
  }

  return (
    <div>
      <header>
        <h1>ÇEÇEN DASKÜP</h1>
        <p>Birlik, kültür ve dayanışma</p>
        <nav>
          <a href="#anasayfa">Ana Sayfa</a>{" "}
          <a href="#hakkimizda">Hakkımızda</a>{" "}
          <a href="#kultur">Kültürümüz</a>{" "}
          <a href="#galeri">Galeri</a>{" "}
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

        <section id="uyelik">
          <h2>{mode === "login" ? "Üye Girişi" : "Yeni Üyelik"}</h2>

          <form onSubmit={handleAuth}>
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

            <button type="submit" disabled={loading}>
              {loading
                ? "İşleniyor..."
                : mode === "login"
                ? "Giriş Yap"
                : "Üye Ol"}
            </button>
          </form>

          <p>
            {mode === "login"
              ? "Henüz üye değil misiniz?"
              : "Zaten hesabınız var mı?"}
          </p>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setMessage("");
            }}
          >
            {mode === "login" ? "Üye Ol" : "Giriş Yap"}
          </button>

          {message && <p>{message}</p>}

          <button type="button" onClick={handleLogout}>
            Çıkış Yap
          </button>
        </section>
      </main>
    </div>
  );
}
