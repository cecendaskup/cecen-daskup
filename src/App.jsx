
ÇEÇEN DASKÜP
Birlik, kültür ve dayanışma

Ana SayfaHakkımızdaKültürümüzGaleriİletişim

Birlikte Daha Güçlüyüz
Çeçen DASKÜP'e hoş geldiniz. Kültürümüzü yaşatmak ve dayanışmamızı güçlendirmek için buradayız.

Üye Girişi
Giriş Yap

Henüz üye değil misiniz?

Üye OlÇıkış Yap olduuuuuuu

İŞTE BUUU! 🎉🐺

ÇEÇEN DASKÜP artık yeni üyelik ve giriş ekranını gösteriyor!

Üyelik ekranı çalışıyor
Şu ana kadar başardıklarımız:

 React uygulaması çalışıyor.

 Supabase bağlantı kodu eklendi.

 Üye girişi ekranı oluşturuldu.

 Üye ol ekranı oluşturuldu.

 Cloudflare dağıtımı başarılı.

Şimdi sıradaki aşama: Gerçek üyelik testi
Önce Üye Ol düğmesine tıkla.

E-posta adresini ve en az 6 karakterli bir şifre gir.

Ardından kayıt işlemini dene.

Bana çıkan sonucu yaz.

Bir sonraki aşamada kullanıcıların kayıtlarını Supabase veritabanında doğrulayacağız. 🚀


PDF'ye dönüştür
Birlik, kültür ve dayanışma ama ana ekranın altında bunun yazması saçma dasküp açılımı yazmalı
Kesinlikle haklısın. Ana sayfanın altında slogan yerine DASKÜP'ün gerçek açılımı yazmalı.

Şöyle değiştirelim:

ÇEÇEN DASKÜP
Çeçen Bozkurt Köyü
Dayanışma, Sosyal ve Kültürel Platformu

Şimdi küçük bir değişiklik yapacağız.
GitHub → src → App.jsx dosyasını aç.

Şu satırı bul:

<p>Birlik, kültür ve dayanışma</p>

Bununla değiştir:

<p>Çeçen Bozkurt Köyü Dayanışma, Sosyal ve Kültürel Platformu</p>

Sonra Commit changes ile kaydet.

Böylece sitenin kimliği daha kurumsal ve anlamlı olacak.


PDF'ye dönüştür
kültürel platform mu kültürel platformun mu
Doğru kullanım, DASKÜP'ün resmî açılımına bağlı.

Kültürel Platformu: Kurumun/platformun adlandırılmasında kullanılır.

Kültürel Platform'un: Platforma ait bir şeyi belirtirken kullanılır.

Burada açılım olarak yazacaksak “Çeçen Bozkurt Köyü Dayanışma, Sosyal ve Kültürel Platformu” daha doğru.

Ancak DASKÜP'ün resmî açılımı buysa bu şekilde kullanalım.


PDF'ye dönüştür
üye girişi de tablo gibi olmamış solda bitişik kötü duruyor onu da düzeltelim
Kesinlikle düzeltelim. Üye giriş ekranı sayfanın soluna yapışık ve düz HTML formu gibi görünmemeli.

ÇEÇEN DASKÜP'ün koyu yeşil ve altın sarısı renklerine uygun, ortalanmış, modern bir üyelik kartı hazırlayalım.

Yeni tasarımda:

Üye Girişi başlığı ortada olacak.

E-posta ve şifre alanları eşit genişlikte olacak.

Giriş Yap butonu belirgin ve şık olacak.

Üye Ol bağlantısı giriş ekranından ayrılacak.

Kartın kenarları yuvarlatılmış ve hafif gölgeli olacak.

Telefon ekranlarında da düzgün görünecek.

1. Adım: App.jsx dosyasını düzenleyelim
GitHub → src → App.jsx dosyasını aç.

Mevcut kodun tamamını aşağıdaki kodla değiştir:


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
        <h1>ÇEÇEN DASKÜP</h1>
        <p>Çeçen Bozkurt Köyü Dayanışma, Sosyal ve Kültürel Platformu</p>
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

2. Adım: style.css dosyasını güzelleştirelim
Mevcut style.css dosyasının en altına şu kodları ekle:


/* Üyelik alanı */

.auth-section {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 15px;
  margin-top: 30px;
}

.auth-card {
  width: 100%;
  max-width: 430px;
  background: white;
  padding: 40px 35px;
  border-radius: 18px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.10);
  text-align: center;
  border: 1px solid #e6e6df;
}

.auth-icon {
  font-size: 42px;
  margin-bottom: 12px;
}

.auth-card h2 {
  color: #173b2b;
  font-size: 28px;
  margin-bottom: 12px;
}

.auth-description {
  color: #777;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 25px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.auth-form input {
  width: 100%;
  padding: 15px;
  border: 1px solid #d8ddd8;
  border-radius: 9px;
  font-size: 15px;
  outline: none;
}

.auth-form input:focus {
  border-color: #173b2b;
  box-shadow: 0 0 0 3px rgba(23, 59, 43, 0.10);
}

.auth-submit {
  width: 100%;
  padding: 15px;
  background: #173b2b;
  color: white;
  border: none;
  border-radius: 9px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.2s;
}

.auth-submit:hover {
  background: #24583e;
}

.auth-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.auth-switch {
  margin-top: 25px;
  color: #666;
  font-size: 14px;
}

.auth-switch button {
  display: block;
  margin: 10px auto 0;
  border: none;
  background: none;
  color: #173b2b;
  font-weight: bold;
  font-size: 15px;
  cursor: pointer;
}

.auth-message {
  margin-top: 18px;
  padding: 12px;
  background: #f0f5ef;
  color: #173b2b;
  border-radius: 8px;
  overflow-wrap: anywhere;
}

.logout-button {
  margin-top: 20px;
  padding: 8px 15px;
  background: transparent;
  border: 1px solid #ddd;
  border-radius: 7px;
  color: #777;
  cursor: pointer;
}

@media (max-width: 500px) {
  .auth-card {
    padding: 30px 20px;
  }

  .auth-card h2 {
    font-size: 24px;
  }
}

3. Adım: Kaydet
İki dosyayı da ayrı





