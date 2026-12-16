import React, { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";
import "./style.css";

const HERO_IMAGES = {
  banner: "/hero-kafkasya.jpg",
  villages: "/kart-koyler.jpg",
  culture: "/kart-kultur.jpg",
  community: "/kart-topluluk.jpg",
  about: "/kart-hakkimizda.jpg",
};

const E2EE_STORAGE_PREFIX = "daskup_e2ee_priv_";

function bufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// Kullanıcı için ECDH anahtar çifti üretir veya cihazda kayıtlı özel anahtarı getirir
async function getOrCreateE2EEKeyPair(userId) {
  const storageKey = `${E2EE_STORAGE_PREFIX}${userId}`;
  const savedPrivateJwk = localStorage.getItem(storageKey);

  if (savedPrivateJwk) {
    const privateJwk = JSON.parse(savedPrivateJwk);
    const { kty, crv, x, y, d } = privateJwk;
    const publicJwk = { kty, crv, x, y, ext: true };

    const [privateKey, publicKey] = await Promise.all([
      window.crypto.subtle.importKey(
        "jwk",
        { kty, crv, x, y, d, ext: true },
        { name: "ECDH", namedCurve: "P-256" },
        false,
        ["deriveKey"]
      ),
      window.crypto.subtle.importKey(
        "jwk",
        publicJwk,
        { name: "ECDH", namedCurve: "P-256" },
        true,
        []
      ),
    ]);

    return {
      privateKey,
      publicKey,
      publicKeyString: JSON.stringify(publicJwk),
    };
  }

  const keyPair = await window.crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey"]
  );

  const [privateJwk, publicJwk] = await Promise.all([
    window.crypto.subtle.exportKey("jwk", keyPair.privateKey),
    window.crypto.subtle.exportKey("jwk", keyPair.publicKey),
  ]);

  localStorage.setItem(storageKey, JSON.stringify(privateJwk));

  return {
    privateKey: keyPair.privateKey,
    publicKey: keyPair.publicKey,
    publicKeyString: JSON.stringify(publicJwk),
  };
}

// İki anahtar (kendi özel anahtarın + karşı tarafın açık anahtarı) ile AES-GCM anahtarı türetir
async function deriveAesKey(privateKey, peerPublicKeyString) {
  const peerJwk = JSON.parse(peerPublicKeyString);
  const peerPublicKey = await window.crypto.subtle.importKey(
    "jwk",
    peerJwk,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );

  return window.crypto.subtle.deriveKey(
    { name: "ECDH", public: peerPublicKey },
    privateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptWithAes(aesKey, plainText) {
  const encoder = new TextEncoder();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    encoder.encode(plainText)
  );

  return {
    iv: bufferToBase64(iv),
    ciphertext: bufferToBase64(cipherBuffer),
  };
}

async function decryptWithAes(aesKey, envelope) {
  const decoder = new TextDecoder();
  const iv = new Uint8Array(base64ToBuffer(envelope.iv));
  const cipherBuffer = base64ToBuffer(envelope.ciphertext);
  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    aesKey,
    cipherBuffer
  );
  return decoder.decode(plainBuffer);
}

export default function App() {
  const [mode, setMode] = useState("login");
  const [showAbout, setShowAbout] = useState(false);
  const [showCulture, setShowCulture] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showVillages, setShowVillages] = useState(false);
  const [showVillageNotice, setShowVillageNotice] = useState(false);
  const [showCultureNotice, setShowCultureNotice] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const toUrlSlug = (text = "") =>
    text
      .toLowerCase()
      .replaceAll("ı", "i")
      .replaceAll("ğ", "g")
      .replaceAll("ü", "u")
      .replaceAll("ş", "s")
      .replaceAll("ö", "o")
      .replaceAll("ç", "c")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const PUBLIC_ROUTES = {
    "/koylerimiz": { title: "Köylerimiz | ÇEÇEN DASKÜP" },
    "/kulturumuz": { title: "Kültürümüz | ÇEÇEN DASKÜP" },
    "/hakkimizda": { title: "Hakkımızda | ÇEÇEN DASKÜP" },
    "/iletisim": { title: "İletişim | ÇEÇEN DASKÜP" },
  };

  function openPublicPage(path) {
    const normalized = path.replace(/\/+$/, "") || "/";
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, "", normalized);
    }
    setShowVillages(normalized === "/koylerimiz");
    setShowCulture(normalized === "/kulturumuz");
    setShowAbout(normalized === "/hakkimizda");
    setShowContact(normalized === "/iletisim");
  }

  function closePublicModal() {
    openPublicPage("/");
  }

  useEffect(() => {
    const syncFromLocation = () => {
      const normalized = window.location.pathname.replace(/\/+$/, "") || "/";
      setShowVillages(normalized === "/koylerimiz");
      setShowCulture(normalized === "/kulturumuz");
      setShowAbout(normalized === "/hakkimizda");
      setShowContact(normalized === "/iletisim");
    };

    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, []);

  useEffect(() => {
    const activePath = showVillages
      ? "/koylerimiz"
      : showCulture
        ? "/kulturumuz"
        : showAbout
          ? "/hakkimizda"
          : showContact
            ? "/iletisim"
            : "/";

    const meta = PUBLIC_ROUTES[activePath];
    document.title = meta
      ? meta.title
      : "ÇEÇEN DASKÜP – Çeçen Köyleri, Kültürü ve Dayanışma";

    const canonicalEl = document.getElementById("canonical-link");
    if (canonicalEl) {
      canonicalEl.setAttribute(
        "href",
        `https://cecen-daskup.bayammelik.workers.dev${activePath}`
      );
    }
  }, [showVillages, showCulture, showAbout, showContact]);

  // Şifre sıfırlama
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  // Başka üyelerin profilini görüntüleme
  const [viewedProfile, setViewedProfile] = useState(null);
  const [viewedProfileLoading, setViewedProfileLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const avatarInputRef = useRef(null);
  const [authReady, setAuthReady] = useState(false);
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postText, setPostText] = useState("");
  const [commentTexts, setCommentTexts] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [busyLikes, setBusyLikes] = useState({});
  const [busyComments, setBusyComments] = useState({});
  const [activePage, setActivePage] = useState("Akış");
  const [selectedVillage, setSelectedVillage] = useState("");
  const [activeVillageModal, setActiveVillageModal] = useState(null);
  const [activeCultureModal, setActiveCultureModal] = useState(null);

  const villages = [
    {
      name: "Ağaçlı",
      province: "Adana",
      district: "Ceyhan",
      status: "confirmed",
      summary:
        "Adana'nın Ceyhan ilçesine bağlı Ağaçlı, il merkezine 80 km ve Ceyhan ilçe merkezine 35 km mesafede, Anavarza antik kenti ve kayalıklarının çevresindeki bereketli Çukurova düzlüğünde yer alır. Eski adı Anavarza veya Çeçen Anavarza olarak bilinen yerleşimin Çeçen muhacirler tarafından kurulduğu ve Cumhuriyet'in ilk yıllarından itibaren Ağaçlı adını almadan önce bölgede 'Çeçen Köyü' olarak tanındığı aktarılmaktadır.\n\n19. yüzyılın ikinci yarısında Kuzey Kafkasya'dan Osmanlı topraklarına yönelen büyük göç dalgaları sırasında Çukurova'ya iskân edilen Çeçen aileler, burada tarım ve hayvancılığa dayalı kalıcı bir köy düzeni oluşturmuştur. Zaman içinde büyükşehirlere verilen göçlere rağmen yerleşim, Çeçen göç tarihinin Çukurova'daki en bilinen ve hafızalarda yer etmiş duraklarından biri olma özelliğini korumaktadır.",
      source:
        "T.C. Ceyhan Kaymakamlığı; Jineps Gazetesi ('Vaynakhların Osmanlı'ya sürgünü', 1 Haziran 2021); ilgili yerleşim ve göç kayıtları.",
    },
    {
      name: "Çardak",
      province: "Kahramanmaraş",
      district: "Göksun",
      status: "confirmed",
      summary:
        "Kahramanmaraş'ın Göksun ilçesine bağlı Çardak, il merkezine 110 km ve Göksun ilçe merkezine 30 km uzaklıkta, Binboğa ve Berit dağlarının eteklerindeki yayla kuşağında konumlanır. 1864 Büyük Kafkas Sürgünü sonrasında Osmanlı Devleti tarafından Göksun ovası ve çevresine yerleştirilen Kuzey Kafkasya muhacirlerinin kurduğu en önemli merkezlerden biridir.\n\nÇeçen ve Çerkes ailelerin bir arada iskân edildiği yerleşim, tarih boyunca Göksun çevresindeki Kafkas diasporasının sosyal, kültürel ve ticari buluşma noktası işlevi görmüştür. Geleneksel mimarisi, mutfak kültürü ve kuşaktan kuşağa aktarılan sözlü tarih anlatılarıyla Çardak, bölge tarihindeki yerini günümüzde de sürdürmektedir.",
      source:
        "Kafkas-Çeçen Kültür Derneği ('Çardak Yerleşkesi' kayıtları); T.C. Göksun Kaymakamlığı; ilgili yerel ve göç kaynakları.",
    },
    {
      name: "Gücüksu",
      province: "Kahramanmaraş",
      district: "Göksun",
      status: "confirmed",
      summary:
        "Kahramanmaraş'ın Göksun ilçesine bağlı Gücüksu, eski kayıtlarda Küçüksu veya Gücük adlarıyla da anılan, Göksun ovasının tarıma elverişli kesimlerinde yer alan bir Kafkas muhacir yerleşimidir. 19. yüzyılın ikinci yarısında Kuzey Kafkasya'daki savaşlar ve sürgünlerin ardından Anadolu'ya gelen Çeçen ailelerin iskân edildiği köyler arasında yer alır.\n\nYerleşimin kuruluşundan itibaren tarım ve hayvancılık temel geçim kaynaklarını oluşturmuş; köy halkı Göksun çevresindeki diğer Çeçen ve Çerkes köyleriyle güçlü akrabalık ve dayanışma bağları kurmuştur. Günümüzde yerleşik nüfusun bir kısmı ilçe ve büyükşehirlere göç etmiş olsa da köy, köklü göç hafızasını yaşatmaya devam etmektedir.",
      source:
        "T.C. Göksun Kaymakamlığı; Kafkas-Çeçen Kültür Derneği; ilgili yerleşim kayıtları.",
    },
    {
      name: "Altınyayla",
      province: "Kahramanmaraş",
      district: "Andırın",
      status: "confirmed",
      summary:
        "Kahramanmaraş'ın Andırın ilçesine bağlı Altınyayla, Andırın ilçe merkezine yaklaşık 28 km uzaklıkta, dağlar ve yaylalar arasında yer alan köklü bir yerleşimdir. Sabahları görülen sisten dolayı yörede 'Sisne' adıyla bilinen yerleşim, 1960 sonrasında bir dönem Kocaçukur olarak anılmış ve daha sonra Altınyayla adını almıştır; ilçe merkeziyle Kahramanmaraş il merkezi arasında ise yaklaşık 80 km'lik bir hat bulunur.\n\n19. yüzyılın ikinci yarısındaki Kafkas göçleri sürecinde Çeçen ailelerin yerleştiği bu hat, engebeli ve merkezlere uzak coğrafyası nedeniyle zaman içinde dışarıya göç vermiştir. Bugün de Andırın'ın yayla ve orman dokusu içindeki yerleşim hafızasını ve göç geçmişinin izlerini taşımaktadır.",
      source:
        "Jineps Gazetesi ('Kahramanmaraş - Türkiye Çerkesleri 29. Bölüm'); T.C. Andırın Kaymakamlığı; yerel Altınyayla (Sisne) ve göç kayıtları.",
    },
    {
      name: "Aşağıborandere",
      province: "Kayseri",
      district: "Pınarbaşı",
      status: "confirmed",
      summary:
        "Kayseri'nin Pınarbaşı ilçesine bağlı Aşağıborandere, Kayseri il merkezine 105 km ve Pınarbaşı ilçe merkezine 14 km mesafede, Uzunyayla platosunun batı uzantısında yer alır. 1864 sonrasında Kuzey Kafkasya'dan göç eden toplulukların Uzunyayla ve Pınarbaşı çevresine iskân edilmesi sürecinde şekillenen yerleşimlerdendir.\n\nUzunyayla'nın sert karasal iklimine ve bozkır coğrafyasına uyum sağlayan muhacir aileler, bölgede tahıl tarımı ve özellikle at ve büyükbaş hayvancılığıyla öne çıkan bir kırsal kültür geliştirmiştir. Aşağıborandere, Pınarbaşı çevresindeki Kafkas yerleşim dokusunun tarihî izlerini taşıyan köyler arasında yer almaktadır.",
      source:
        "T.C. Pınarbaşı Kaymakamlığı; Kayseri İl Kültür ve Turizm Müdürlüğü; Kafkas göçü ve yerleşim kayıtları.",
    },
    {
      name: "Çöğürlü (Arınç)",
      province: "Muş",
      district: "Merkez",
      status: "confirmed",
      summary:
        "Muş Merkez'e bağlı Çöğürlü, eski ve yerel adıyla Arınç olarak bilinen, Muş ovasının verimli tarım alanları üzerinde kurulu tarihî bir yerleşimdir. 1859'da Şeyh Şamil'in esaretinin ardından ve 1864 Büyük Sürgünü sonrasında Kuzey Kafkasya'dan Osmanlı topraklarına göç eden Çeçen-İnguş muhacirlerinin Muş yöresine iskân edilen kollarından biri buraya yerleştirilmiştir.\n\nMuş ovasındaki diğer Kafkas muhacir köyleriyle birlikte bölgenin demografik ve kültürel çeşitliliğine katkı sunan yerleşimde, uzun yıllar boyunca anadil, geleneksel misafirperverlik ve toplumsal dayanışma kuralları yaşatılmıştır. Yerleşim, Doğu Anadolu'daki Çeçen-İnguş iskân tarihinin en belirgin örneklerinden biri olarak kayıtlarda yer alır.",
      source:
        "DergiPark ('Kafkasya'dan Muş Yöresine Göçler ve Göçmenlerin İskânı'); T.C. Muş Valiliği; ilgili göç kayıtları.",
    },
    {
      name: "Eski Şaskan (Aydıngün)",
      province: "Muş",
      district: "Merkez",
      status: "confirmed",
      summary:
        "Muş Merkez'e bağlı Eski Şaskan, resmî kayıtlarda Aydıngün adıyla da geçen ve Muş ovasında yer alan köklü bir Kafkas muhacir köyüdür. 1864 sonrası büyük göç dalgasında Kuzey Kafkasya'dan ayrılan Çeçen-İnguş toplulukları ile özellikle İnguşların Galgay koluna mensup ailelerin iskân edildiği yerleşimlerden biridir.\n\nGöç sonrası ilk yıllarda zorlu iklim ve salgın hastalık koşullarına rağmen ayakta kalmayı başaran köy halkı, ovadaki tarım ve hayvancılık faaliyetleriyle yerleşik düzeni pekiştirmiştir. Bölgedeki diğer Vaynakh yerleşimleriyle sıkı akrabalık bağlarına sahip olan köy, tarihsel kimliğini koruyan önemli yerleşimlerdendir.",
      source:
        "DergiPark ('Kafkasya'dan Muş Yöresine Göçler ve Göçmenlerin İskânı'); T.C. Muş Valiliği; ilgili yerleşim kayıtları.",
    },
    {
      name: "Kıyıbaşı",
      province: "Muş",
      district: "Merkez",
      status: "confirmed",
      summary:
        "Muş Merkez'e bağlı Kıyıbaşı, il merkezine yaklaşık 40 km mesafede, Karasu ve Murat nehri havzasına yakın bir konumda yer alır. 19. yüzyılın ikinci yarısında ve 20. yüzyıl başındaki göç hareketleri kapsamında Kuzey Kafkasya'dan gelen göçmenlerin Muş yöresine iskân edilmesiyle oluşmuş yerleşimler arasında anılır.\n\nNehir boyu ve ova ekosisteminin sunduğu tarım ve otlak imkânları, yerleşimin ekonomik yapısını belirleyen temel unsurlar olmuştur. Kıyıbaşı, Muş çevresindeki Kafkas göçmenlerinin tarihî yerleşim hattının bir parçası olarak kaynaklarda yer almaktadır.",
      source:
        "T.C. Muş Valiliği; Jineps Gazetesi ('Vaynakhların Osmanlı'ya sürgünü', 1 Haziran 2021); ilgili yerleşim kayıtları.",
    },
    {
      name: "Tepeköy",
      province: "Muş",
      district: "Merkez",
      status: "confirmed",
      summary:
        "Muş Merkez'e bağlı Tepeköy, Muş il merkezine 45 km ve Varto ilçe merkezine 22 km mesafede, tarihî Muş-Erzurum ulaşım güzergâhı üzerinde konumlanır. 1860'lı yıllar ile 1877–1878 Osmanlı-Rus Savaşı (93 Harbi) sonrasında Kuzey Kafkasya'dan Anadolu'ya sığınan muhacirlerin iskân edildiği stratejik noktalardan biridir.\n\nYol güzergâhı üzerindeki konumu sayesinde hem Varto hem de Muş merkezindeki yerleşimlerle sürekli etkileşim içinde kalan köy, Kafkas göçmenlerinin bölgedeki yerleşme ve tutunma mücadelesinin önemli tanıklarındandır. Günümüzde de bölgenin bilinen yerleşimleri arasında varlığını sürdürmektedir.",
      source:
        "T.C. Muş Valiliği; Jineps Gazetesi ('Vaynakhların Osmanlı'ya sürgünü', 1 Haziran 2021); ilgili yerleşim kayıtları.",
    },
    {
      name: "Ulusırt",
      province: "Muş",
      district: "Varto",
      status: "confirmed",
      summary:
        "Muş'un Varto ilçesine bağlı Ulusırt, il merkezine yaklaşık 60 km uzaklıktaki Varto kazasının dağlık ve yaylalık kırsal kuşağında yer alır. 1864 Kafkas Sürgünü ve 1877–1878 Osmanlı-Rus Savaşı sonrasında Osmanlı Devleti tarafından Varto çevresine iskân edilen Kafkas muhacirlerinin yerleşim alanı içinde kaydedilir.\n\nYüksek rakımlı coğrafyası nedeniyle hayvancılık ve yaylacılık kültürünün ön planda olduğu yerleşimde, göçmen aileler zamanla bölge şartlarına uygun bir yaşam biçimi inşa etmiştir. Ulusırt, Varto havzasındaki Çeçen ve Kafkas iskân kayıtlarında adı geçen yerleşimlerden biridir.",
      source:
        "T.C. Varto Kaymakamlığı; T.C. Muş Valiliği; ilgili yerleşim kayıtları.",
    },
    {
      name: "Yukarıhöyük",
      province: "Sivas",
      district: "Kangal",
      status: "confirmed",
      summary:
        "Sivas'ın Kangal ilçesine bağlı Yukarıhöyük, Osmanlı arşiv ve iskân kayıtlarında 'Çeçen Sıçanhöyük' adıyla da anılan tarihî bir yerleşimdir. 1856 Kırım Savaşı sonrasında başlayan ve 1860'lı yıllarda yoğunlaşan göç dalgaları sırasında Sivas vilayetine iskân edilen ilk Çeçen topluluklarının yerleştiği köyler arasında bulunur.\n\nKangal platosunun geniş bozkır arazileri üzerinde kurulan köyde, muhacir aileler tarım ve küçükbaş-büyükbaş hayvancılıkla geçimlerini sağlamıştır. Arşiv belgelerinde doğrudan Çeçen iskânıyla kaydedilmiş olması, Yukarıhöyük'ü Sivas vilayeti göç araştırmaları açısından önemli bir örnek haline getirmektedir.",
      source:
        "T.C. Kangal Kaymakamlığı; Sivas İl Kültür ve Turizm Müdürlüğü; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları').",
    },
    {
      name: "Alaçayır",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı Alaçayır, Sivas il merkezine 123 km ve Şarkışla ilçe merkezine 28 km mesafede yer alır. 1856 Kırım Savaşı sonrası ve 1860'lı yıllardaki Kafkas göçleri sürecinde Sivas sancağına bağlı Şarkışla kazasına iskân edilen Çeçen köyleri arasında geçmektedir.\n\nŞarkışla çevresindeki diğer Çeçen yerleşimleriyle yakın coğrafi ve sosyal bağlar içinde gelişen Alaçayır, 19. yüzyıl ortalarından itibaren bölgeye yerleşen muhacirlerin oluşturduğu kırsal dokunun bir parçası olmuştur. Günümüzde de Şarkışla'nın tarihî Çeçen iskân köyleri arasında anılmaktadır.",
      source:
        "T.C. Şarkışla Kaymakamlığı; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); Sivas İl Kültür ve Turizm Müdürlüğü.",
    },
    {
      name: "Baltalar",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı Baltalar, Sivas il merkezine 110 km ve Şarkışla ilçe merkezine 20 km uzaklıkta konumlanır. 19. yüzyılın ikinci yarısında Kuzey Kafkasya'dan Osmanlı topraklarına göç eden Çeçen ailelerin Şarkışla çevresine yerleştirilmesiyle oluşan iskân kuşağı içinde yer alır.\n\nTarım ve hayvancılığa dayalı köy ekonomisi etrafında şekillenen Baltalar, civardaki komşu Çeçen köyleriyle birlikte ortak dil, düğün ve dayanışma geleneklerini uzun yıllar boyunca sürdürmüştür. Yerleşim, Sivas vilayeti Çeçen iskân listelerinde yer alan köklü köylerden biridir.",
      source:
        "T.C. Şarkışla Kaymakamlığı; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); Sivas İl Kültür ve Turizm Müdürlüğü.",
    },
    {
      name: "Bozkurt",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı Bozkurt köyü, Kızılırmak kenarında, yaklaşık 1.276 metre rakımda ve ilçe merkezine yaklaşık 18 km, il merkezine ise 109 km mesafede yer alan bir Çeçen yerleşimidir. Kırım Savaşı sonrasında ve 1860'lı yıllardaki Kafkas göçleri sürecinde Sivas vilayeti ve çevresine iskân edilen Çeçen topluluklarının yerleşim hafızasını taşır; köy mezarlığındaki 1872 tarihli en eski taşlar bu döneme yakın bir yerleşime işaret ederken köyün 1907'den beri Bozkurt adıyla anıldığı aktarılır. Yerel anlatılarda yerleşimin önceden 'Kaldırak' adıyla bilindiği, zamanla arazi ve otlakların Çeçen ailelerin eline geçmesiyle köyün bugünkü adını aldığı ifade edilir. Geçmişte Akçakışla bucağıyla da ilişkilendirilen yerleşimde, 1965'te 517 olan nüfus büyükşehirlere verilen göçlerle 2000'de 211'e, 2021'de ise 79'a gerilemiş; yerleşik nüfus azalmakla birlikte yaz aylarında hareketlilik sürmektedir.\n\nKaynakça: T.C. Şarkışla Kaymakamlığı; Sivas İl Kültür ve Turizm Müdürlüğü; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); Jineps Gazetesi ('Vaynakhların Osmanlı'ya sürgünü', 1 Haziran 2021); Deniz Karakurt ('Bozkurt Köyünün Kuruluşu' yerel derlemesi).",
    },
    {
      name: "Canabdal",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı Canabdal, Sivas il merkezine yaklaşık 125–133 km ve Şarkışla ilçe merkezine 42 km mesafede, ilçenin kırsal kesiminde yer alır. 1856 sonrası ve 1860'lı yıllardaki Kafkas göçleri sırasında Sivas vilayetine iskân edilen Çeçen yerleşimleri arasında kaydedilmiştir.\n\nYerleşim, Şarkışla yöresinin tarihî ve kültürel coğrafyasında hem göçmen iskânı hem de çevresindeki yerel ziyaret yerleri ve sözlü tarih anlatılarıyla dikkat çeker. Uzak mesafesine rağmen bölgedeki diğer Çeçen köyleriyle tarihsel bağını koruyan yerleşimlerden biridir.",
      source:
        "T.C. Şarkışla Kaymakamlığı; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); DergiPark ('Şarkışla Yöresinde Ziyaret Yerleri').",
    },
    {
      name: "İlyashacı",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı İlyashacı, Sivas il merkezine 118 km ve Şarkışla ilçe merkezine 24 km uzaklıkta bulunur. 19. yüzyılın ikinci yarısında Kuzey Kafkasya'dan Osmanlı Devleti'ne sığınan Çeçen muhacirlerin Şarkışla kazasına bağlı köylere yerleştirilmesi sürecinde iskân alanlarından biri olmuştur.\n\nKızılırmak havzasının kırsal dokusu içinde yer alan köyde, göç sonrası dönemde tarım ve hayvancılığa dayalı yerleşik hayat kurulmuştur. İlyashacı, Sivas ve Şarkışla yöresindeki Çeçen göç tarihini belgeleyen akademik çalışmalarda yer alan yerleşimler arasındadır.",
      source:
        "T.C. Şarkışla Kaymakamlığı; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); Sivas İl Kültür ve Turizm Müdürlüğü.",
    },
    {
      name: "Kazancık",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı Kazancık, Şarkışla ilçe merkezine yaklaşık 18 km, Sivas il merkezine ise yaklaşık 109–110 km mesafede yer alır. Kırım Savaşı sonrasında ve 1860'lı yıllarda Sivas vilayetine yapılan Çeçen iskânı kayıtlarında adı geçen yerleşimlerden biridir.\n\nŞarkışla'daki diğer Çeçen köylerine yakın konumu sayesinde sosyal ve kültürel etkileşimini canlı tutan Kazancık, hem göç tarihi hem de yöresel kültür hafızası bakımından bölge araştırmalarında yer bulmaktadır. Zaman içinde büyükşehirlere verilen göçlere rağmen köyün tarihsel kimliği korunmaktadır.",
      source:
        "T.C. Şarkışla Kaymakamlığı; Sivas İl Kültür ve Turizm Müdürlüğü; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları').",
    },
    {
      name: "Demirköprü (Kızıldon)",
      province: "Sivas",
      district: "Şarkışla",
      status: "confirmed",
      summary:
        "Sivas'ın Şarkışla ilçesine bağlı Demirköprü, eski ve tarihî kaynaklarda geçen adıyla Kızıldon olarak bilinen yerleşimdir. 19. yüzyılın ikinci yarısındaki Kafkas göçleri kapsamında Sivas vilayeti ve Şarkışla çevresine iskân edilen Çeçen topluluklarının yerleşim noktaları arasında yer alır.\n\nKızılırmak havzasının su ve mera imkânlarından yararlanan köy, Şarkışla'daki diğer Çeçen yerleşimleriyle aynı göç dalgasının ve iskân politikasının ürünü olarak şekillenmiştir. Eski adı Kızıldon ile arşiv ve göç literatüründe sıkça anılan köklü yerleşimlerdendir.",
      source:
        "T.C. Şarkışla Kaymakamlığı; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); Sivas İl Kültür ve Turizm Müdürlüğü.",
    },
    {
      name: "Çınardere",
      province: "Çanakkale",
      district: "Biga",
      status: "confirmed",
      summary:
        "Çanakkale'nin Biga ilçesine bağlı Çınardere, Çanakkale il merkezine 74 km ve Biga ilçe merkezine 19 km mesafede, Biga'nın ormanlık ve engebeli iç kesimlerinde yer alır. 1864 Büyük Kafkas Sürgünü ve 1877–1878 Osmanlı-Rus Savaşı sonrasında Güney Marmara'ya yönlendirilen Kuzey Kafkasya muhacirlerinin Biga çevresinde kurduğu ve iskân edildiği köyler arasındadır.\n\nKafkasya'nın ormanlık ve dağlık coğrafyasını andıran doğasıyla muhacir ailelerin benimsediği yerleşimde, Çeçen ve diğer Kafkas muhacir aileler tarım, hayvancılık ve ormancılıkla geçimlerini sağlamıştır. Çınardere, Marmara bölgesindeki Çeçen iskân izlerini taşıyan en önemli yerleşimlerden biridir.",
      source:
        "T.C. Biga Kaymakamlığı; Çınardere Köyü kuruluş kayıtları; yerel tarih yayınları.",
    },
  ];

  const villageNoticeBox = (
    <div
      style={{
        background: "#f3f8f5",
        border: "1px solid #c9dfd2",
        borderRadius: "12px",
        padding: "12px 16px",
        marginTop: "12px",
        marginBottom: "18px",
        color: "#173b2b",
        fontSize: "14px",
        lineHeight: "1.6",
      }}
    >
      <strong>Bilgilendirme:</strong> Bu listedeki bazı yerleşimlerde günümüzde
      de Çeçen ailelerin yaşadığı bildirilirken, bazıları yalnızca geçmişteki
      iskân ve göç kayıtlarında yer alan tarihî yerleşimlerdir; bazı kayıtlarda
      ise kaynaklar arası ad veya nüfus farklılıkları not düşülmüştür. Her
      kayıtta güncel yaşam ve iskân durumuna dair bilgi belirtilmiştir.
    </div>
  );

  const [feedTab, setFeedTab] = useState("community");
  // Arkadaşlık sistemi
  const [memberSearch, setMemberSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [friendships, setFriendships] = useState([]);
  const [friendProfiles, setFriendProfiles] = useState([]);
  const [friendActionLoading, setFriendActionLoading] = useState(false);
  const [incomingProfiles, setIncomingProfiles] = useState([]);
  // Özel mesajlaşma sistemi
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [e2eeKeys, setE2eeKeys] = useState(null);
  const [chatPanelOpen, setChatPanelOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadBySender, setUnreadBySender] = useState({});
  const [incomingNotice, setIncomingNotice] = useState("");
  const [friendRequestNotice, setFriendRequestNotice] = useState("");
  const [notificationPermission, setNotificationPermission] = useState(
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported"
  );
  // Gönderi düzenleme ve menü
  const [openMenu, setOpenMenu] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const menuItems = [
    { icon: "🏠", name: "Akış" },
    { icon: "👤", name: "Profilim" },
    { icon: "👥", name: "Arkadaşlar" },
    { icon: "📷", name: "Fotoğraflar" },
    { icon: "💬", name: "Mesajlar" },
    { icon: "🔔", name: "Bildirimler" },
    { icon: "🏘️", name: "Köylerimiz" },
    { icon: "ℹ️", name: "Hakkımızda" },
    { icon: "❤️", name: "Kültürümüz" },
    { icon: "🖼️", name: "Fotoğraf Galerisi" },
    { icon: "📢", name: "Duyurular" },
    { icon: "🤝", name: "Topluluğumuz" },
  ];

  const hakkimizdaIcerigi = (
    <div className="about-content">
      <h1>ÇEÇEN DASKÜP</h1>
      <h3>Köklerimiz Bir, Geleceğimiz Bir.</h3>
      <h2>Biz kimiz?</h2>
      <p>
        ÇEÇEN DASKÜP, Çeçen halkının tarihini, kültürünü, geleneklerini ve
        toplumsal bağlarını yaşatmak; Türkiye'de ve dünyanın farklı bölgelerinde
        yaşayan Çeçenleri ortak bir platformda buluşturmak amacıyla oluşturulmuş
        bir dijital topluluk platformudur.
      </p>
      <p>
        Bizleri bir araya getiren yalnızca ortak bir geçmiş değil; aynı zamanda
        dilimiz, kültürümüz, geleneklerimiz, aile bağlarımız ve gelecek nesillere
        bırakmak istediğimiz ortak mirasımızdır.
      </p>
      <h2>Tarihimiz ve köklerimiz</h2>
      <p>
        Kökenleri Kuzey Kafkasya'ya dayanan Çeçen halkı, tarih boyunca zorlu
        mücadelelerden ve büyük göçlerden geçmiştir. Özellikle 19. yüzyılda
        yaşanan savaşlar ve siyasi gelişmeler sonucunda çok sayıda Çeçen,
        yurdunu terk ederek Osmanlı topraklarına göç etmek zorunda kalmıştır.
      </p>
      <p>
        Anadolu'nun farklı bölgelerine yerleşen Çeçen aileler, yeni yaşam
        alanlarında zamanla köyler kurmuş, toplumsal bağlarını korumuş ve
        kültürel değerlerini kuşaktan kuşağa aktarmıştır.
      </p>
      <p>
        Bugün Türkiye'nin farklı şehirlerinde yaşayan Çeçen toplulukları,
        geçmişten gelen bu ortak hafızanın önemli bir parçasıdır.
      </p>
      <h2>Amacımız</h2>
      <p>
        ÇEÇEN DASKÜP olarak amacımız, geçmişimizle geleceğimiz arasında
        güçlü bir bağ kurmaktır.
      </p>
      <ul>
        <li>Çeçen tarihini ve kültürünü tanıtmak.</li>
        <li>Türkiye'deki Çeçen köylerini tanımak ve tanıtmak.</li>
        <li>Köylerimizin tarihlerini, fotoğraflarını ve hatıralarını gelecek nesillere aktarmak.</li>
        <li>Farklı şehirlerde yaşayan Çeçenler arasındaki iletişimi güçlendirmek.</li>
        <li>Kültürel değerlerimizi, geleneklerimizi ve dilimizi yaşatmak.</li>
        <li>Genç nesillerin kendi köklerini tanımasına katkı sağlamak.</li>
        <li>Toplumsal dayanışmayı ve birlik ruhunu geliştirmek.</li>
      </ul>
      <h2>Geleceğe bakışımız</h2>
      <p>
        Geçmişimizi unutmadan geleceğe yürümek istiyoruz. Büyüklerimizin
        hatıralarını, köylerimizin hikâyelerini ve kültürel mirasımızı yalnızca
        bugün için değil, bizden sonraki nesiller için de korumayı önemsiyoruz.
      </p>
      <p>
        Çünkü biliyoruz ki bir halkı yaşatan yalnızca geçmişi değil,
        geçmişinden aldığı değerleri geleceğe taşıyabilmesidir.
      </p>
      <h3>ÇEÇEN DASKÜP – Köklerimiz Bir, Geleceğimiz Bir.</h3>
    </div>
  );

  const kulturumuzIcerigi = (
    <div className="about-content">
      <h1>ÇEÇEN KÜLTÜRÜ</h1>
      <h3>Geçmişten Geleceğe Taşınan Bir Miras</h3>
      <p>
        Kültürümüzü tanıyın, geleneklerimizi ve ortak
        değerlerimizi birlikte yaşatalım.
      </p>
      <div className="koyler-grid">
        {[
          {
            name: "Geleneksel Kıyafetler",
            description: "Çeçen kültürünün geleneksel giyim mirası.",
            image: "/gelenekselkıyafet.png",
            summary:
              "Çeçenlerin geleneksel kıyafetleri, tarih boyunca şekillenen maddi kültürün önemli parçalarından biridir. Günlük yaşamda, özel günlerde ve törenlerde kullanılan kıyafetler; yaşanılan coğrafyanın şartlarını, toplumsal yaşamı ve estetik anlayışı yansıtır.\n\nErkek kıyafetlerinde çerkeska, beşmet, papakha, gazırlar ve burka öne çıkan unsurlar arasındadır. Kadın kıyafetlerinde ise uzun elbiseler, zarif işlemeler, kemerler ve baş örtüleri dikkat çeker.\n\nGeleneksel kıyafetler yalnızca giyim ihtiyacını karşılamamış, aynı zamanda geçmişin yaşam biçimini ve el sanatlarını günümüze taşıyan kültürel değerler olmuştur. Günümüzde bu kıyafetler özellikle kültürel etkinliklerde, düğünlerde ve geleneksel gösterilerde yaşatılmaktadır.",
            source:
              "Cecenistan.com ('Çeçen geleneksel kıyafetleri ve papakha'); Kuzey Kafkasya giyim kültürü ve maddi kültür kayıtları; ilgili kültürel kaynaklar.",
          },
          {
            name: "Düğünler ve Danslar",
            description: "Geleneksel düğünlerimiz ve danslarımız.",
            image: "/düğünvedans.jpeg",
            summary:
              "Çeçen kültüründe düğünler, ailelerin ve toplumun bir araya geldiği önemli sosyal buluşmalardır. Geleneksel Çeçen düğünü ve şenlik geleneği lovzar (ve ceug ile birlikte) olarak anılır; düğünler ve şenlikler müzik, dans ve topluluk buluşmalarıyla şekillenir.\n\nÇeçen halk dansları, kültürel mirasımızın önemli unsurlarından biridir. Kadın ve erkek dansçıların kendilerine özgü hareketleri, duruşları ve dans adabı bulunur. Geleneksel danslarda zarafet, ölçülülük ve karşılıklı saygı ön plandadır.\n\nMüzik ve dans, geçmişten günümüze Çeçen toplumunun ortak hafızasını ve kültürel kimliğini yansıtmaya devam etmektedir. Düğünlerde ve kültürel etkinliklerde yaşatılan bu gelenekler, kuşaklar arasındaki kültürel bağın korunmasına katkı sağlamaktadır.",
            source:
              "Kafkas-Çeçen Kültür Derneği etkinlik ve kültür kayıtları; GZT ('Çeçenlerin Tarihi, Kültürü ve Gelenekleri'); ilgili kültürel ve folklor kayıtları.",
          },
          {
            name: "Tarihimiz",
            description: "Geçmişimizden günümüze uzanan ortak hafızamız.",
            image: "/grozny.jpg",
            summary:
              "Çeçenlerin tarihi, Kuzey Kafkasya'nın tarihî coğrafyası ve burada yüzyıllar boyunca şekillenen toplumsal yaşamla iç içedir. Kendilerini Nohçi olarak adlandıran Çeçenler, dilleri, gelenekleri ve kültürel değerleriyle Kafkasya'nın köklü halklarından biridir.\n\n18 ve 19. yüzyıllarda Rus İmparatorluğu'nun Kafkasya'daki genişlemesi, bölgede uzun süre devam eden savaşlara ve büyük toplumsal değişimlere neden olmuştur. Bu süreçte çok sayıda Çeçen, yurtlarını terk etmek zorunda kalmış; 1860'lı yıllardan itibaren Osmanlı topraklarına göç eden Çeçen toplulukları Anadolu'nun farklı bölgelerine yerleştirilmiştir.\n\nÇeçen tarihinin en acı olaylarından biri, 23 Şubat 1944 tarihinde Stalin yönetimi tarafından gerçekleştirilen sürgündür. Çeçen ve İnguş halkları toplu olarak Orta Asya ve Sibirya'ya gönderilmiş, çok sayıda insan sürgün koşullarında hayatını kaybetmiştir. 1956 yılında geri dönüşe izin verilmiş, 1957 yılında Çeçen-İnguş Özerk Cumhuriyeti yeniden kurulmuştur.\n\nYaşanan göçler, sürgünler ve savaşlar Çeçen toplumunun tarihini derinden etkilemiştir. Buna rağmen dil, aile bağları, gelenekler ve kültürel değerler kuşaktan kuşağa aktarılmaya devam etmiştir. ÇEÇEN DASKÜP olarak amacımız, bu ortak tarihi unutmamak, geçmişimizi doğru kaynaklarla belgelemek ve gelecek nesillere aktarmaktır.",
            source:
              "Kuzey Kafkasya göç ve sürgün tarihi kayıtları; Çeçen-İnguş Özerk Cumhuriyeti tarih kayıtları; ilgili tarih ve araştırma kaynakları.",
          },
          {
            name: "Yemek Kültürümüz",
            description: "Geleneksel mutfağımız ve yöresel lezzetlerimiz.",
            image: "/gılnıs.jpg",
            summary:
              "Çeçen mutfağı, Kuzey Kafkasya'nın coğrafi koşulları ve tarihî yaşam biçimi içinde şekillenmiş köklü bir yemek kültürüne sahiptir. Et, buğday ve mısır unu, süt ürünleri, sebzeler ve çeşitli doğal ürünler geleneksel mutfağın temel bileşenlerini oluşturur.\n\nJijig galnış (yörelere ve kaynaklara göre galnış, gılnış veya gırnış gibi biçimlerle de anılır), Çeçen mutfağının en bilinen yemeklerinden biridir. Et, hamur ve sarımsaklı sosla hazırlanan bu yemek, geleneksel sofraların önemli lezzetleri arasında yer alır. Mısır unundan yapılan siskal (sıskıl) ile çepalgaş gibi geleneksel hamur ve ekmek çeşitleri de mutfak kültürünün öne çıkan unsurlarındandır.\n\nÇeçen yemek kültürünün önemli özelliklerinden biri de misafire verilen değerdir. Sofra, yalnızca yemek yenilen bir yer değil; ailelerin, akrabaların ve misafirlerin bir araya geldiği, paylaşımın ve dayanışmanın yaşatıldığı bir buluşma alanıdır.\n\nGeçmişten günümüze aktarılan yemek tarifleri, hazırlanış biçimleri ve sofra gelenekleri Çeçen kültürel mirasının önemli parçalarıdır. Bu değerlerin korunması ve gelecek nesillere aktarılması, kültürel kimliğimizin yaşatılması açısından önem taşımaktadır.",
            source:
              "Türkiye Turizm Ansiklopedisi ('Galnış / Gılnış' kayıtları); Çeçenistan ve Kafkas mutfak kültürü kayıtları; ilgili yerel ve kültürel kaynaklar.",
          },
        ].map((culture, index) => (
          <div
            className="koy-card"
            key={index}
            onClick={() => {
              setActiveCultureModal(culture);
              setShowCulture(false);
              setShowCultureNotice(false);
            }}
          >
            <div className="koy-card-image">
              {culture.image ? (
                <img
                  src={encodeURI(culture.image)}
                  alt={culture.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
              ) : (
                "📷"
              )}
            </div>
            <h3>{culture.name}</h3>
            <p>{culture.description}</p>
            <span>Keşfet →</span>
          </div>
        ))}
      </div>
    </div>
  );
  const iletisimIcerigi = (
    <div className="about-content">
      <h1>BİZİMLE İLETİŞİME GEÇİN</h1>
      <h3>ÇEÇEN DASKÜP – Köklerimiz Bir, Geleceğimiz Bir.</h3>
      <p>
        ÇEÇEN DASKÜP ile ilgili görüş, öneri, soru ve taleplerinizi
        bize iletebilirsiniz.
      </p>
      <p>
        Köylerimiz, kültürümüz ve dijital platformumuz hakkındaki
        düşünceleriniz bizim için değerlidir.
      </p>
      <h2>İletişim Bilgilerimiz</h2>
      <p>
        <strong>E-posta:</strong>{" "}
        <a href="mailto:cecendaskup@gmail.com">
          cecendaskup@gmail.com
        </a>
      </p>
      <p>
        Mesajlarınızı bekliyoruz. İlginiz ve katkılarınız için
        teşekkür ederiz.
      </p>
    </div>
  );

  const scrollToAuth = (nextMode = "login") => {
    setMode(nextMode);
    setMessage("");
    setTimeout(() => {
      document.getElementById("uyelik")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 30);
  };

  const getUsername = () => {
    const name =
      profile?.username ||
      user?.user_metadata?.username ||
      "";
    return typeof name === "string" ? name.trim() : "";
  };

  // Başka bir üyenin profilini aç
  const openUserProfile = async (profileId) => {
    if (!profileId) return;
    if (profileId === user?.id) {
      setViewedProfile(null);
      setActivePage("Profilim");
      return;
    }
    setViewedProfileLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, username, avatar_url")
        .eq("id", profileId)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        setMessage("Kullanıcı profili bulunamadı.");
        return;
      }
      setViewedProfile(data);
      setActivePage("ÜyeProfili");
    } catch (error) {
      console.error("Profil açılamadı:", error);
      setMessage("Profil açılırken bir hata oluştu.");
    } finally {
      setViewedProfileLoading(false);
    }
  };

  // Profil fotoğrafı yükleme
  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Lütfen bir fotoğraf dosyası seçin.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("Fotoğraf boyutu en fazla 5 MB olabilir.");
      e.target.value = "";
      return;
    }
    setAvatarLoading(true);
    setMessage("");
    try {
      const extension = file.name.split(".").pop().toLowerCase();
      const filePath = `${user.id}/${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { contentType: file.type });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      const avatarUrl = data.publicUrl;
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", user.id);
      if (updateError) {
        await supabase.storage.from("avatars").remove([filePath]);
        throw updateError;
      }
      setProfile((prev) => ({ ...prev, avatar_url: avatarUrl }));
      setMessage("Profil fotoğrafın başarıyla güncellendi! 🐺");
    } catch (error) {
      setMessage("Fotoğraf yüklenemedi: " + error.message);
    } finally {
      setAvatarLoading(false);
      e.target.value = "";
    }
  };

  // Profil fotoğrafını kaldır
  const removeAvatar = async () => {
    if (!user || !profile?.avatar_url || avatarLoading) return;
    if (!window.confirm("Profil fotoğrafını kaldırmak istiyor musun?")) return;
    setAvatarLoading(true);
    try {
      const oldPath = profile.avatar_url.split("/avatars/")[1];
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: null })
        .eq("id", user.id);
      if (error) throw error;
      setProfile((prev) => ({ ...prev, avatar_url: null }));
      if (oldPath) {
        await supabase.storage.from("avatars").remove([
          decodeURIComponent(oldPath.split("?")[0]),
        ]);
      }
      setMessage("Profil fotoğrafın kaldırıldı.");
    } catch (error) {
      setMessage("Fotoğraf kaldırılamadı: " + error.message);
    } finally {
      setAvatarLoading(false);
    }
  };

  const getAuthor = () => {
    const name = getUsername();
    return name ? "@" + name : "ÇEÇEN DASKÜP Üyesi";
  };

  // Son aktiflik zamanını göster
  const formatLastSeen = (lastSeenAt) => {
    if (!lastSeenAt) return "Henüz aktiflik bilgisi yok";
    const lastSeen = new Date(lastSeenAt).getTime();
    const now = Date.now();
    const difference = Math.max(0, now - lastSeen);
    if (difference < 2 * 60 * 1000) {
      return "Şu an aktif";
    }
    const minutes = Math.floor(difference / 60000);
    if (minutes < 60) {
      return `${minutes} dakika önce aktifti`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours} saat önce aktifti`;
    }
    const days = Math.floor(hours / 24);
    return `${days} gün önce aktifti`;
  };

  const isOnline = (lastSeenAt) => {
    if (!lastSeenAt) return false;
    return Date.now() - new Date(lastSeenAt).getTime() < 2 * 60 * 1000;
  };

  // Tarayıcı bildirim izni
  const requestBrowserNotificationPermission = async () => {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === "granted") {
        setMessage("Tarayıcı bildirimleri etkinleştirildi! 🐺");
      } else {
        setMessage("Tarayıcı bildirim izni verilmedi.");
      }
    } catch (error) {
      console.error("Bildirim izni hatası:", error);
    }
  };

  // Okunmamış mesaj sayısını getir
  const fetchUnreadCount = async () => {
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    if (!currentUser) {
      setUnreadCount(0);
      return;
    }
    const { count, error } = await supabase
      .from("direct_messages")
      .select("*", { count: "exact", head: true })
      .eq("receiver_id", currentUser.id)
      .is("read_at", null);
    if (error) {
      console.error("Okunmamış mesaj sayısı alınamadı:", error);
      return;
    }
    setUnreadCount(count || 0);
  };

  // Kişi bazında okunmamış mesajları getir
  const fetchUnreadBySender = async () => {
    if (!user) {
      setUnreadBySender({});
      return;
    }
    const { data, error } = await supabase
      .from("direct_messages")
      .select("sender_id")
      .eq("receiver_id", user.id)
      .is("read_at", null);
    if (error) {
      console.error("Kişi bazlı mesaj sayısı alınamadı:", error);
      return;
    }
    const counts = {};
    (data || []).forEach((msg) => {
      counts[msg.sender_id] = (counts[msg.sender_id] || 0) + 1;
    });
    setUnreadBySender(counts);
  };

  // Mesaj sayacını düzenli güncelle
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    fetchUnreadCount();
    fetchUnreadBySender();
    const interval = setInterval(() => {
      fetchUnreadCount();
      fetchUnreadBySender();
    }, 10000);

    return () => clearInterval(interval);
  }, [user]);

  // Supabase Realtime ile yeni mesajları takip et
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`direct-messages-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "direct_messages",
          filter: `receiver_id=eq.${user.id}`,
        },
        async (payload) => {
          await fetchUnreadCount();
          await fetchUnreadBySender();
          if (
            payload.eventType === "INSERT" &&
            selectedFriend &&
            selectedFriend.id === payload.new.sender_id
          ) {
            loadMessages(payload.new.sender_id);
          }
          if (
            payload.eventType === "INSERT" &&
            (!selectedFriend ||
              selectedFriend.id !== payload.new.sender_id)
          ) {
            setIncomingNotice("Yeni bir özel mesajın var! 💬");
            if (
              "Notification" in window &&
              Notification.permission === "granted"
            ) {
              new Notification("ÇEÇEN DASKÜP", {
                body: "Yeni bir özel mesajın var! 💬",
                icon: "/cecen-logo.png.png",
              });
            }
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, selectedFriend]);

  async function resolveMessageContent(msg, currentUserId, keys, peerPublicKey) {
    if (!msg?.e2ee_payload || !keys?.privateKey || !peerPublicKey) {
      return msg.content;
    }
    const envelope =
      msg.sender_id === currentUserId
        ? msg.e2ee_payload.for_sender || msg.e2ee_payload.for_receiver
        : msg.e2ee_payload.for_receiver;

    if (!envelope?.iv || !envelope?.ciphertext) {
      return msg.content;
    }

    try {
      const aesKey = await deriveAesKey(keys.privateKey, peerPublicKey);
      return await decryptWithAes(aesKey, envelope);
    } catch (err) {
      console.error("Mesaj çözülemedi:", err);
      return "🔒 Bu cihazda anahtar bulunamadığı için mesaj çözülemedi.";
    }
  }

  // Mesajları yükle
  const loadMessages = async (friendId) => {
    if (!user || !friendId) return;
    setMessagesLoading(true);
    const { data, error } = await supabase
      .from("direct_messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true });
    if (error) {
      console.error("Mesajlar yüklenemedi:", error);
      setMessage("Mesajlar yüklenemedi: " + error.message);
    } else {
      const visibleMessages = (data || []).filter((msg) => {
        if (msg.sender_id === user.id && msg.deleted_by_sender) return false;
        if (msg.receiver_id === user.id && msg.deleted_by_receiver) return false;
        return true;
      });

      const peerProfile =
        friendProfiles.find((f) => f.id === friendId) || selectedFriend;
      const decryptedMessages = await Promise.all(
        visibleMessages.map(async (msg) => ({
          ...msg,
          content: await resolveMessageContent(
            msg,
            user.id,
            e2eeKeys,
            peerProfile?.public_key
          ),
        }))
      );
      setMessages(decryptedMessages);
      const { error: readError } = await supabase
        .from("direct_messages")
        .update({ read_at: new Date().toISOString() })
        .eq("sender_id", friendId)
        .eq("receiver_id", user.id)
        .is("read_at", null);
      if (readError) {
        console.error("Mesajlar okundu olarak işaretlenemedi:", readError);
      }
      await fetchUnreadCount();
      await fetchUnreadBySender();
    }
    setMessagesLoading(false);
  };

  // Mesaj kutusunu sil (yalnızca kendi kutunda gizler)
  const deleteConversation = async (friendId) => {
    if (!user || !friendId) return;
    const confirmed = window.confirm(
      "Bu kişiyle olan mesaj kutunu silmek istiyor musun?"
    );
    if (!confirmed) return;

    try {
      const [sentRes, receivedRes] = await Promise.all([
        supabase
          .from("direct_messages")
          .update({ deleted_by_sender: true })
          .eq("sender_id", user.id)
          .eq("receiver_id", friendId),
        supabase
          .from("direct_messages")
          .update({ deleted_by_receiver: true })
          .eq("sender_id", friendId)
          .eq("receiver_id", user.id),
      ]);

      if (sentRes.error) throw sentRes.error;
      if (receivedRes.error) throw receivedRes.error;

      setMessages([]);
      setSelectedFriend(null);
      setDeleteMode(false);
      await fetchUnreadCount();
      await fetchUnreadBySender();
      setMessage("Mesaj kutusu silindi.");
    } catch (error) {
      console.error("Mesaj kutusu silinemedi:", error);
      setMessage("Mesaj kutusu silinemedi: " + error.message);
    }
  };

  // Mesajı yalnızca kendinden sil
  const deleteMessageForMe = async (msg) => {
    if (!user || !msg?.id) return;
    const isSender = msg.sender_id === user.id;
    const patch = isSender
      ? { deleted_by_sender: true }
      : { deleted_by_receiver: true };

    const { error } = await supabase
      .from("direct_messages")
      .update(patch)
      .eq("id", msg.id);

    if (error) {
      setMessage("Mesaj silinemedi: " + error.message);
      return;
    }
    setMessages((prev) => prev.filter((item) => item.id !== msg.id));
  };

  // Kendi gönderdiğin mesajı herkesten sil
  const deleteMessageForEveryone = async (msg) => {
    if (!user || !msg?.id || msg.sender_id !== user.id) return;

    const { data, error } = await supabase
      .from("direct_messages")
      .delete()
      .eq("id", msg.id)
      .eq("sender_id", user.id)
      .select();

    if (error) {
      setMessage("Mesaj herkesten silinemedi: " + error.message);
      return;
    }

    if (!data || data.length === 0) {
      setMessage("Mesaj veritabanından silinemedi.");
      return;
    }

    setMessages((prev) => prev.filter((item) => item.id !== msg.id));
  };

  // Mesaj gönder
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!user || !selectedFriend || !messageText.trim() || sendingMessage) {
      return;
    }
    setSendingMessage(true);
    const plainContent = messageText.trim();

    let payloadToInsert = {
      sender_id: user.id,
      receiver_id: selectedFriend.id,
      content: plainContent,
      e2ee_payload: null,
    };

    if (e2eeKeys?.privateKey && selectedFriend?.public_key) {
      try {
        const aesKey = await deriveAesKey(
          e2eeKeys.privateKey,
          selectedFriend.public_key
        );
        const encrypted = await encryptWithAes(aesKey, plainContent);
        payloadToInsert = {
          sender_id: user.id,
          receiver_id: selectedFriend.id,
          content: "[E2EE Şifreli Mesaj]",
          e2ee_payload: {
            v: 1,
            for_receiver: encrypted,
            for_sender: encrypted,
          },
        };
      } catch (err) {
        console.error("Mesaj şifrelenemedi:", err);
        setMessage("Mesaj şifrelenirken bir hata oluştu.");
        setSendingMessage(false);
        return;
      }
    }

    const { data, error } = await supabase
      .from("direct_messages")
      .insert(payloadToInsert)
      .select()
      .single();

    if (error) {
      setMessage("Mesaj gönderilemedi: " + error.message);
    } else {
      setMessages((prev) => [
        ...prev,
        { ...data, content: plainContent },
      ]);
      setMessageText("");
    }
    setSendingMessage(false);
  };

  // Arkadaşlıkları yükle
  const loadFriendships = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("friendships")
      .select("*")
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`);
    if (error) {
      console.error("Arkadaşlıklar yüklenemedi:", error);
      setMessage("Arkadaşlıklar yüklenemedi: " + error.message);
      return;
    }
    const records = data || [];
    setFriendships(records);
    const friendIds = records
      .filter((item) => item.status === "accepted")
      .map((item) =>
        item.requester_id === user.id
          ? item.receiver_id
          : item.requester_id
      );
    const incomingIds = records
      .filter(
        (item) =>
          item.receiver_id === user.id &&
          item.status === "pending"
      )
      .map((item) => item.requester_id);
    const allIds = [...new Set([...friendIds, ...incomingIds])];
    if (allIds.length === 0) {
      setFriendProfiles([]);
      setIncomingProfiles([]);
      return;
    }
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, username, first_name, last_name, last_seen_at, public_key")
      .in("id", allIds);
    if (profileError) {
      console.error("Üye profilleri yüklenemedi:", profileError);
      return;
    }
    const profileList = profiles || [];
    setFriendProfiles(
      profileList.filter((profile) => friendIds.includes(profile.id))
    );
    setIncomingProfiles(
      profileList.filter((profile) => incomingIds.includes(profile.id))
    );
  };

  // Yeni arkadaşlık isteklerini anlık takip et
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`friendship-notifications-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "friendships",
          filter: `receiver_id=eq.${user.id}`,
        },
        async (payload) => {
          const request = payload.new;
          if (request.status !== "pending") return;
          const { data: sender, error } = await supabase
            .from("profiles")
            .select("id, username, first_name, last_name")
            .eq("id", request.requester_id)
            .maybeSingle();
          if (error) {
            console.error("Bildirim profili alınamadı:", error);
          }
          const senderName = sender
            ? `${sender.first_name || ""} ${sender.last_name || ""}`.trim()
            : "Bir kullanıcı";
          setFriendRequestNotice(
            `${senderName} sana arkadaşlık isteği gönderdi! 🐺`
          );
          if (sender) {
            setIncomingProfiles((prev) => {
              if (prev.some((item) => item.id === sender.id)) {
                return prev;
              }
              return [...prev, sender];
            });
          }
          setFriendships((prev) => {
            if (prev.some((item) => item.id === request.id)) {
              return prev;
            }
            return [...prev, request];
          });
          if (
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            const notification = new Notification("ÇEÇEN DASKÜP 🐺", {
              body: `${senderName} sana arkadaşlık isteği gönderdi.`,
              icon: "/cecen-logo.png.png",
              tag: `friend-request-${request.id}`,
            });
            notification.onclick = () => {
              window.focus();
              setActivePage("Arkadaşlar");
              notification.close();
            };
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Arkadaşlık isteğini kabul et veya reddet
  const respondFriendRequest = async (requesterId, status) => {
    if (!user) return;
    if (status === "rejected") {
      const { data, error } = await supabase
        .from("friendships")
        .delete()
        .eq("requester_id", requesterId)
        .eq("receiver_id", user.id)
        .eq("status", "pending")
        .select("id");
      if (error) {
        console.error("İstek reddedilemedi:", error);
        setMessage("İstek reddedilemedi: " + error.message);
        return;
      }
      if (!data || data.length === 0) {
        setMessage("İstek silinemedi. Yetki veya RLS ayarlarını kontrol edin.");
        return;
      }
      setMessage("Arkadaşlık isteği reddedildi.");
      await loadFriendships();
      return;
    }
    const { error } = await supabase
      .from("friendships")
      .update({ status: "accepted" })
      .eq("requester_id", requesterId)
      .eq("receiver_id", user.id)
      .eq("status", "pending");
    if (error) {
      console.error("İşlem başarısız:", error);
      setMessage("İşlem başarısız: " + error.message);
      return;
    }
    setMessage("Arkadaşlık isteği kabul edildi! 🐺");
    await loadFriendships();
  };

  // Arkadaşı sil
  const removeFriend = async (friendId) => {
    if (!user) return;
    const confirmed = window.confirm(
      "Bu kişiyi arkadaşlarından silmek istediğine emin misin?"
    );
    if (!confirmed) return;
    const { data, error } = await supabase
      .from("friendships")
      .delete()
      .eq("status", "accepted")
      .or(
        `and(requester_id.eq.${user.id},receiver_id.eq.${friendId}),and(requester_id.eq.${friendId},receiver_id.eq.${user.id})`
      )
      .select("id");
    if (error) {
      console.error("Arkadaş silinemedi:", error);
      setMessage("Arkadaş silinemedi: " + error.message);
      return;
    }
    if (!data || data.length === 0) {
      setMessage(
        "Arkadaş silinemedi. Yetki veya RLS ayarlarını kontrol edin."
      );
      return;
    }
    setMessage("Arkadaş listenden kaldırıldı. 🐺");
    await loadFriendships();
  };

  // Kullanıcı oturumu açıldığında arkadaşlıkları yükle
  useEffect(() => {
    if (user) {
      loadFriendships();
    } else {
      setFriendships([]);
      setFriendProfiles([]);
      setIncomingProfiles([]);
    }
  }, [user]);

  // Üye ara
  const searchMembers = async () => {
    const search = memberSearch.trim();
    if (!search || !user) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, username, first_name, last_name")
      .ilike("username", `%${search}%`)
      .neq("id", user.id)
      .limit(20);
    if (error) {
      console.error("Üye arama hatası:", error);
      setMessage("Üyeler aranırken bir hata oluştu: " + error.message);
      setSearchResults([]);
    } else {
      setSearchResults(data || []);
    }
    setSearchLoading(false);
  };

  // Arkadaşlık isteği gönder
  const sendFriendRequest = async (receiverId) => {
    if (!user || friendActionLoading) return;
    setFriendActionLoading(true);
    setMessage("");
    try {
      const existing = friendships.find(
        (item) =>
          (item.requester_id === user.id &&
            item.receiver_id === receiverId) ||
          (item.requester_id === receiverId &&
            item.receiver_id === user.id)
      );
      if (existing) {
        setMessage(
          existing.status === "accepted"
            ? "Bu kişi zaten arkadaşınız."
            : "Bu kişiyle zaten bekleyen bir arkadaşlık isteğiniz var."
        );
        return;
      }
      const { error } = await supabase
        .from("friendships")
        .insert({
          requester_id: user.id,
          receiver_id: receiverId,
          status: "pending",
        });
      if (error) throw error;
      setMessage("Arkadaşlık isteği başarıyla gönderildi! 🐺");
      await loadFriendships();
    } catch (error) {
      console.error("Arkadaşlık isteği hatası:", error);
      setMessage("Arkadaşlık isteği gönderilemedi: " + error.message);
    } finally {
      setFriendActionLoading(false);
    }
  };

  // Gönderilen arkadaşlık isteğini iptal et
  const cancelFriendRequest = async (friendshipId) => {
    if (!user || friendActionLoading) return;
    setFriendActionLoading(true);
    setMessage("");
    try {
      const { error } = await supabase
        .from("friendships")
        .delete()
        .eq("id", friendshipId)
        .eq("requester_id", user.id)
        .eq("status", "pending");
      if (error) throw error;
      setMessage("Arkadaşlık isteği iptal edildi.");
      await loadFriendships();
    } catch (error) {
      setMessage("İstek iptal edilemedi: " + error.message);
    } finally {
      setFriendActionLoading(false);
    }
  };

  // Oturum kontrolü
  useEffect(() => {
    let mounted = true;
    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;
      if (error) setMessage(error.message);
      setUser(data?.session?.user ?? null);
      setAuthReady(true);
    }
    checkSession();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
      if (event === "PASSWORD_RECOVERY") {
        setIsResettingPassword(true);
        setMessage("Yeni şifrenizi belirleyebilirsiniz.");
      }
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Kullanıcının son aktiflik zamanını güncelle
  useEffect(() => {
    if (!user) return;
    let updating = false;
    const updateLastSeen = async () => {
      if (updating) return;
      updating = true;
      const { error } = await supabase
        .from("profiles")
        .update({
          last_seen_at: new Date().toISOString(),
        })
        .eq("id", user.id);
      if (error) {
        console.error(
          "Aktiflik güncellenemedi:",
          JSON.stringify(error, null, 2)
        );
      }
      updating = false;
    };
    updateLastSeen();
    const interval = setInterval(updateLastSeen, 30000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        updateLastSeen();
      }
    };
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );
    return () => {
      clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [user]);

  // Profil yükleme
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
        setMessage("Profil yüklenemedi: " + error.message);
        return;
      }
      setProfile(data);
      try {
        const keys = await getOrCreateE2EEKeyPair(user.id);
        if (!active) return;
        setE2eeKeys(keys);
        if (!data?.public_key || data.public_key !== keys.publicKeyString) {
          await supabase
            .from("profiles")
            .update({ public_key: keys.publicKeyString })
            .eq("id", user.id);
        }
      } catch (e) {
        console.error("E2EE anahtarı hazırlanamadı:", e);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [user]);

  // Gönderileri, beğenileri ve yorumları yükle
  useEffect(() => {
    let active = true;
    async function loadPosts() {
      if (!user) {
        setPosts([]);
        return;
      }
      setPostsLoading(true);
      try {
        const { data: postData, error } = await supabase
          .from("posts")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!active) return;
        const postIds = (postData || []).map((p) => p.id);
        if (postIds.length === 0) {
          setPosts([]);
          return;
        }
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
        if (likesResult.error) throw likesResult.error;
        if (commentsResult.error) throw commentsResult.error;
        const likes = likesResult.data || [];
        const comments = commentsResult.data || [];
        const authorIds = [
          ...new Set([
            ...(postData || []).map((p) => p.user_id),
            ...comments.map((c) => c.user_id),
          ]),
        ].filter(Boolean);
        let profileMap = new Map();
        if (authorIds.length > 0) {
          const { data: authorProfiles, error: profileError } =
            await supabase
              .from("profiles")
              .select("id,username,avatar_url")
              .in("id", authorIds);
          if (profileError) throw profileError;
          profileMap = new Map(
            (authorProfiles || []).map((p) => [p.id, p])
          );
        }
        if (!active) return;
        const displayAuthor = (userId, oldAuthor) => {
          const authorProfile = profileMap.get(userId);
          const name =
            authorProfile?.username ||
            (userId === user.id ? getUsername() : "");
          if (typeof name === "string" && name.trim()) {
            return "@" + name.trim().replace(/^@/, "");
          }
          if (
            typeof oldAuthor === "string" &&
            oldAuthor.trim() &&
            !oldAuthor.includes("[object Object]")
          ) {
            return oldAuthor;
          }
          return "ÇEÇEN DASKÜP Üyesi";
        };
        const formattedPosts = (postData || []).map((post) => {
          const postLikes = likes.filter(
            (like) => like.post_id === post.id
          );
          const postComments = comments
            .filter((comment) => comment.post_id === post.id)
            .map((comment) => ({
              ...comment,
              author: displayAuthor(comment.user_id, comment.author),
              avatar_url:
                profileMap.get(comment.user_id)?.avatar_url || null,
            }));
          return {
            id: post.id,
            text: post.content,
            user_id: post.user_id,
            author: displayAuthor(post.user_id, post.author),
            avatar_url:
              profileMap.get(post.user_id)?.avatar_url || null,
            date: new Date(post.created_at).toLocaleString("tr-TR"),
            likes: postLikes.length,
            liked: postLikes.some(
              (like) => like.user_id === user.id
            ),
            comments: postComments,
          };
        });
        setPosts(formattedPosts);
      } catch (error) {
        console.error("Gönderiler yüklenemedi:", error);
        setMessage("Gönderiler yüklenemedi: " + error.message);
      } finally {
        if (active) {
          setPostsLoading(false);
        }
      }
    }
    loadPosts();
    return () => {
      active = false;
    };
  }, [user]);

  // Üye olma ve giriş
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
          throw new Error("Şifreler eşleşmiyor!");
        }
        if (password.length < 6) {
          throw new Error("Şifreniz en az 6 karakter olmalıdır.");
        }
        if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
          throw new Error("Kullanıcı adı 3-20 karakter olmalıdır.");
        }
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: "https://cecen-daskup.bayammelik.workers.dev/",
            data: {
              first_name: firstName.trim(),
              last_name: lastName.trim(),
              username: cleanUsername,
              display_name: `${firstName.trim()} ${lastName.trim()}`,
            },
          },
        });
        if (error) throw error;
        setMessage(
          "Kayıt başarılı! E-posta doğrulama bağlantısını kontrol edin."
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

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setMessage("Önce e-posta adresinizi yazın.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: window.location.origin,
        }
      );
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Şifre yenileme bağlantısı e-posta adresinize gönderildi.");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Yeni şifreyi kaydet
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    if (newPassword.length < 6) {
      setMessage("Şifreniz en az 6 karakter olmalıdır.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage("Şifreler eşleşmiyor.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      setNewPassword("");
      setConfirmNewPassword("");
      setIsResettingPassword(false);
      setMessage("Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz.");
    } catch (error) {
      setMessage(error.message || "Şifre güncellenemedi.");
    } finally {
      setLoading(false);
    }
  };

  // Çıkış
  async function handleLogout() {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMessage(error.message);
    } else {
      setPosts([]);
      setProfile(null);
      setFriendships([]);
      setFriendProfiles([]);
      setIncomingProfiles([]);
      setSelectedFriend(null);
      setMessages([]);
      setUnreadCount(0);
      setUnreadBySender({});
      setMessageText("");
      setIncomingNotice("");
      setActivePage("Akış");
      setMessage("");
    }
    setLoading(false);
  }

  // Gönderi oluştur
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
        author: getAuthor(),
        avatar_url: profile?.avatar_url || null,
        date: new Date(data.created_at).toLocaleString("tr-TR"),
        likes: 0,
        liked: false,
        comments: [],
      };
      setPosts((prev) => [newPost, ...prev]);
      setPostText("");
      setMessage("Paylaşımın başarıyla yayınlandı!");
    } catch (error) {
      setMessage("Paylaşım yapılamadı: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  // Gönderi düzenleme
  async function savePostEdit(postId) {
    if (!editingText.trim() || savingEdit) return;
    setSavingEdit(true);
    setMessage("");
    try {
      const { data, error } = await supabase
        .from("posts")
        .update({ content: editingText.trim() })
        .eq("id", postId)
        .eq("user_id", user.id)
        .select()
        .single();
      if (error) throw error;
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? { ...post, text: data.content }
            : post
        )
      );
      setEditingPost(null);
      setEditingText("");
      setOpenMenu(null);
      setMessage("Gönderin güncellendi.");
    } catch (error) {
      setMessage("Düzenleme yapılamadı: " + error.message);
    } finally {
      setSavingEdit(false);
    }
  }

  // Gönderi silme
  async function deletePost(postId) {
    if (!window.confirm("Bu gönderiyi ve yorumlarını silmek istiyor musun?")) {
      return;
    }
    setMessage("");
    try {
      const { data, error } = await supabase
        .from("posts")
        .delete()
        .eq("id", postId)
        .eq("user_id", user.id)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error(
          "Gönderi silinemedi. Yetkinizi veya RLS ayarlarını kontrol edin."
        );
      }
      setPosts((prev) => prev.filter((post) => post.id !== postId));
      setOpenMenu(null);
      setMessage("Gönderi silindi.");
    } catch (error) {
      setMessage("Silme işlemi başarısız: " + error.message);
    }
  }

  // Yorum silme
  async function deleteComment(postId, commentId) {
    if (!window.confirm("Bu yorumu silmek istiyor musun?")) return;
    try {
      const { data, error } = await supabase
        .from("comments")
        .delete()
        .eq("id", commentId)
        .eq("user_id", user.id)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error(
          "Yorum silinemedi. Yalnızca kendi yorumunuzu silebilirsiniz."
        );
      }
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: post.comments.filter(
                  (c) => c.id !== commentId
                ),
              }
            : post
        )
      );
      setMessage("Yorum silindi.");
    } catch (error) {
      setMessage("Yorum silinemedi: " + error.message);
    }
  }

  // Beğeni
  async function likePost(postId) {
    if (!user || busyLikes[postId]) return;
    setBusyLikes((prev) => ({ ...prev, [postId]: true }));
    try {
      const { data: existingLike, error: checkError } = await supabase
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
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                likes: likes.length,
                liked: likes.some((l) => l.user_id === user.id),
              }
            : post
        )
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyLikes((prev) => ({ ...prev, [postId]: false }));
    }
  }

  // Yorum ekleme
  async function addComment(postId) {
    const content = commentTexts[postId]?.trim();
    if (!content || !user || busyComments[postId]) return;
    setBusyComments((prev) => ({ ...prev, [postId]: true }));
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
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [
                  ...post.comments,
                  { ...data, author: getAuthor() },
                ],
              }
            : post
        )
      );
      setCommentTexts((prev) => ({ ...prev, [postId]: "" }));
      setMessage("Yorumun başarıyla gönderildi.");
    } catch (error) {
      setMessage("Yorum gönderilemedi: " + error.message);
    } finally {
      setBusyComments((prev) => ({ ...prev, [postId]: false }));
    }
  }

  // Gönderi kartı
  function renderPost(post) {
    const isOwner = post.user_id === user.id;
    return (
      <article className="post-card" key={post.id}>
        <div className="post-author">
          <button
            type="button"
            className={`post-avatar profile-link ${
              post.avatar_url ? "has-photo" : "is-emoji"
            }`}
            onClick={() => openUserProfile(post.user_id)}
          >
            {post.avatar_url ? (
              <img
                src={post.avatar_url}
                alt={`${post.author} profil fotoğrafı`}
              />
            ) : (
              "🐺"
            )}
          </button>
          <div>
            <button
              type="button"
              className="profile-name-link"
              onClick={() => openUserProfile(post.user_id)}
            >
              <strong>{post.author}</strong>
            </button>
            <small>{post.date}</small>
          </div>
          {isOwner && (
            <div style={{ marginLeft: "auto", position: "relative" }}>
              <button
                type="button"
                onClick={() =>
                  setOpenMenu(openMenu === post.id ? null : post.id)
                }
                aria-label="Gönderi seçenekleri"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "25px",
                  padding: "4px 10px",
                }}
              >
                ⋮
              </button>
              {openMenu === post.id && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "35px",
                    zIndex: 20,
                    background: "white",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    minWidth: "145px",
                    padding: "5px",
                  }}
                >
                  <button
                    type="button"
                    style={menuButtonStyle}
                    onClick={() => {
                      setEditingPost(post.id);
                      setEditingText(post.text);
                      setOpenMenu(null);
                    }}
                  >
                    ✏️ Düzenle
                  </button>
                  <button
                    type="button"
                    style={{ ...menuButtonStyle, color: "#c62828" }}
                    onClick={() => deletePost(post.id)}
                  >
                    🗑️ Sil
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {editingPost === post.id ? (
          <div style={{ marginTop: "12px" }}>
            <textarea
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              rows={4}
              style={{ width: "100%", boxSizing: "border-box" }}
            />
            <button
              type="button"
              disabled={savingEdit || !editingText.trim()}
              onClick={() => savePostEdit(post.id)}
            >
              {savingEdit ? "Kaydediliyor..." : "Kaydet"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPost(null);
                setEditingText("");
              }}
            >
              Vazgeç
            </button>
          </div>
        ) : (
          <p>{post.text}</p>
        )}
        <div className="post-actions">
          <button
            type="button"
            onClick={() => likePost(post.id)}
            disabled={!!busyLikes[post.id]}
          >
            {post.liked ? "❤️ Beğeniyi Geri Çek" : "🤍 Beğen"}
            {" "}({post.likes})
          </button>
          <button
            type="button"
            onClick={() =>
              setOpenComments((prev) => ({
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
              {post.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="comment-item"
                  style={{ position: "relative" }}
                >
                  <strong>{comment.author}</strong>
                  <p>{comment.content}</p>
                  {comment.user_id === user.id && (
                    <button
                      type="button"
                      onClick={() => deleteComment(post.id, comment.id)}
                      title="Yorumu sil"
                      style={{
                        position: "absolute",
                        right: 0,
                        top: 0,
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        color: "#c62828",
                      }}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))}
              {post.comments.length === 0 && (
                <p>Henüz yorum yapılmamış.</p>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addComment(post.id);
              }}
            >
              <input
                type="text"
                placeholder="Yorumunu yaz..."
                value={commentTexts[post.id] || ""}
                onChange={(e) =>
                  setCommentTexts((prev) => ({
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
                {busyComments[post.id] ? "Gönderiliyor..." : "Gönder"}
              </button>
            </form>
          </div>
        )}
      </article>
    );
  }

  // Akış sekmesine göre gönderileri filtrele
  const visiblePosts =
    feedTab === "community"
      ? posts
      : posts.filter(
          (post) =>
            post.user_id === user.id ||
            friendProfiles.some((friend) => friend.id === post.user_id)
        );

  const menuButtonStyle = {
    display: "block",
    width: "100%",
    padding: "10px",
    textAlign: "left",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    borderRadius: "5px",
  };

  // Oturum yükleniyor
  if (!authReady) {
    return (
      <div className="auth-card">
        <h2>ÇEÇEN DASKÜP</h2>
        <p>Yükleniyor...</p>
      </div>
    );
  }

  // Yeni şifre belirleme ekranı
  if (isResettingPassword) {
    return (
      <section id="uyelik" className="auth-section">
        <div className="auth-card">
          <div className="auth-icon">
            <img
              src="/cecen-logo.png.png"
              alt="ÇEÇEN DASKÜP"
              style={{
                width: "100px",
                height: "100px",
                objectFit: "contain",
              }}
            />
          </div>
          <h2>Yeni Şifre Belirle</h2>
          <p className="auth-description">
            Hesabınız için yeni bir şifre oluşturun.
          </p>
          <form onSubmit={handleUpdatePassword} className="auth-form">
            <input
              type="password"
              placeholder="Yeni şifreniz"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
            <input
              type="password"
              placeholder="Yeni şifrenizi tekrar yazın"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              minLength={6}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="auth-submit"
            >
              {loading ? "Kaydediliyor..." : "YENİ ŞİFREMİ KAYDET"}
            </button>
          </form>
          {message && (
            <p className="auth-message">{message}</p>
          )}
        </div>
      </section>
    );
  }

  // Giriş yapılmış ekran
  if (user) {
    return (
      <div className="social-app">
        <header className="social-header">
          <div className="social-brand social-brand--left">
            <img
              src="/cecen-logo.png.png"
              alt="ÇEÇEN DASKÜP"
              className="social-logo-large"
            />
            <div className="social-header-title">
              <h1>ÇEÇEN DASKÜP</h1>
              <p>Çeçen Dayanışma, Sosyal ve Kültürel Platform</p>
            </div>
          </div>
          <div className="social-header-motif" aria-hidden="true">
            ◈  ✦  ◈  ✦  ◈
          </div>
        </header>
        {showCulture && (
          <div
            onClick={() => setShowCulture(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.7)",
              zIndex: 9999,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                background: "#fff",
                width: "100%",
                maxWidth: "850px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "16px",
                padding: "30px",
                boxSizing: "border-box",
              }}
            >
              <button
                type="button"
                onClick={() => setShowCulture(false)}
                style={{
                  position: "sticky",
                  top: 0,
                  float: "right",
                  background: "#c62828",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 15px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  zIndex: 2,
                }}
              >
                ✕ Kapat
              </button>
              {kulturumuzIcerigi}
            </div>
          </div>
        )}
        {showAbout && (
          <div
            onClick={() => setShowAbout(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.7)",
              zIndex: 9999,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                background: "#fff",
                width: "100%",
                maxWidth: "850px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "16px",
                padding: "30px",
                boxSizing: "border-box",
              }}
            >
              <button
                type="button"
                onClick={() => setShowAbout(false)}
                style={{
                  position: "sticky",
                  top: 0,
                  float: "right",
                  background: "#c62828",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 15px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  zIndex: 2,
                }}
              >
                ✕ Kapat
              </button>
              {hakkimizdaIcerigi}
            </div>
          </div>
        )}
        {showVillages && (
          <div
            onClick={() => setShowVillages(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.7)",
              zIndex: 9999,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                background: "#fff",
                width: "100%",
                maxWidth: "1000px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "16px",
                padding: "30px",
                boxSizing: "border-box",
              }}
            >
              <button
                type="button"
                onClick={() => setShowVillages(false)}
                style={{
                  position: "sticky",
                  top: 0,
                  float: "right",
                  background: "#c62828",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "9px 15px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  zIndex: 2,
                }}
              >
                ✕ Kapat
              </button>
              <h2>Köylerimiz</h2>
              <p>
                Köylerimizi keşfedin, kültürümüzü ve ortak değerlerimizi yaşatın.
              </p>
              {villageNoticeBox}
              <div className="koyler-grid">
                {villages.map((village, index) => (
                  <div
                    className="koy-card"
                    key={index}
                    onClick={() => {
                      setSelectedVillage(village.name);
                      setActiveVillageModal(village);
                      setShowVillages(false);
                    }}
                  >
                    <div className="koy-card-image">📷</div>
                    <h3>{village.name}</h3>
                    <p>{village.district} / {village.province}</p>
                    <span>Köyü İncele →</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeVillageModal && (
          <div
            onClick={() => setActiveVillageModal(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.75)",
              zIndex: 10000,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                width: "100%",
                maxWidth: "640px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "18px",
                padding: "30px",
                boxSizing: "border-box",
                textAlign: "left",
                boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "14px",
                }}
              >
                <h2 style={{ color: "#173b2b", margin: 0 }}>
                  🏘️ {activeVillageModal.name} Köyü
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveVillageModal(null)}
                  style={{
                    background: "#c62828",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✕ Kapat
                </button>
              </div>

              <p style={{ color: "#547b65", fontWeight: "bold", marginBottom: "14px" }}>
                {activeVillageModal.district} / {activeVillageModal.province}
              </p>

              <p
                style={{
                  lineHeight: "1.8",
                  color: "#24352b",
                  margin: 0,
                  whiteSpace: "pre-line",
                }}
              >
                {activeVillageModal.summary ||
                  `${activeVillageModal.name}, ${activeVillageModal.province} ilinin ${activeVillageModal.district} ilçesine bağlı Çeçen yerleşimlerinden biridir.`}
              </p>

              {activeVillageModal.source && (
                <p
                  style={{
                    marginTop: "14px",
                    marginBottom: 0,
                    fontSize: "13px",
                    color: "#547b65",
                    lineHeight: "1.6",
                  }}
                >
                  <strong>Kaynakça:</strong> {activeVillageModal.source}
                </p>
              )}
            </div>
          </div>
        )}

        {activeCultureModal && (
          <div
            onClick={() => setActiveCultureModal(null)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.75)",
              zIndex: 10000,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "20px",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                width: "100%",
                maxWidth: "640px",
                maxHeight: "85vh",
                overflowY: "auto",
                borderRadius: "18px",
                padding: "30px",
                boxSizing: "border-box",
                textAlign: "left",
                boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "14px",
                }}
              >
                <h2 style={{ color: "#173b2b", margin: 0 }}>
                  🏛️ {activeCultureModal.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveCultureModal(null)}
                  style={{
                    background: "#c62828",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✕ Kapat
                </button>
              </div>

             <p style={{ color: "#547b65", fontWeight: "bold", marginBottom: "14px" }}>
                {activeCultureModal.description}
              </p>

              {activeCultureModal.image && (
                <img
                  src={encodeURI(activeCultureModal.image)}
                  alt={activeCultureModal.name}
                  style={{
                    width: "100%",
                    maxHeight: "260px",
                    objectFit: "cover",
                    borderRadius: "12px",
                    marginBottom: "14px",
                  }}
                />
              )}

              <p
                style={{
                  lineHeight: "1.8",
                  color: "#24352b",
                  margin: 0,
                  whiteSpace: "pre-line",
                }}
              >
                {activeCultureModal.summary ||
                  `${activeCultureModal.name} başlığına ait temel kültürel bilgiler burada yer alır.`}
              </p>

              {activeCultureModal.source && (
                <p
                  style={{
                    marginTop: "14px",
                    marginBottom: 0,
                    fontSize: "13px",
                    color: "#547b65",
                    lineHeight: "1.6",
                  }}
                >
                  <strong>Kaynakça:</strong> {activeCultureModal.source}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="social-layout">
          <aside className="social-sidebar">
            <div className="member-info">
              <div className="member-avatar">🐺</div>
              <strong>
                {profile?.first_name ||
                  user.user_metadata?.first_name || "Üye"}{" "}
                {profile?.last_name ||
                  user.user_metadata?.last_name || ""}
              </strong>
              <small>@{getUsername() || "üye"}</small>
              <small>{user.email}</small>
            </div>
            <h3>MENÜ</h3>
            {menuItems.map((item, index) => (
              <React.Fragment key={item.name}>
                {index === 7 && (
                  <h3 className="menu-section-title">
                    DİĞER BÖLÜMLER
                  </h3>
                )}
                <button
                  type="button"
                  className={
                    activePage === item.name
                      ? "side-link active"
                      : "side-link"
                  }
                  onClick={async () => {
                    if (item.name === "Kültürümüz") {
                      setShowCulture(true);
                      return;
                    }
                    if (item.name === "Köylerimiz") {
                      setShowVillages(true);
                      return;
                    }
                    if (item.name === "Hakkımızda") {
                      setShowAbout(true);
                      return;
                    }
                    setActivePage(item.name);
                    setMessage("");
                    if (item.name === "Arkadaşlar") {
                      loadFriendships();
                    }
                    if (item.name === "Mesajlar") {
                      setIncomingNotice("");
                      if (
                        "Notification" in window &&
                        Notification.permission === "default"
                      ) {
                        try {
                          await Notification.requestPermission();
                        } catch (error) {
                          console.error("Bildirim izni alınamadı:", error);
                        }
                      }
                      fetchUnreadCount();
                    }
                  }}
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                  {item.name === "Mesajlar" && unreadCount > 0 && (
                    <span
                      style={{
                        background: "#e53935",
                        color: "#fff",
                        borderRadius: "50%",
                        minWidth: "21px",
                        height: "21px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: "bold",
                        marginLeft: "auto",
                        padding: "0 4px",
                        boxSizing: "border-box",
                      }}
                    >
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                  {item.name === "Bildirimler" && incomingProfiles.length > 0 && (
                    <span
                      style={{
                        background: "#e53935",
                        color: "#fff",
                        borderRadius: "50%",
                        minWidth: "21px",
                        height: "21px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: "bold",
                        marginLeft: "auto",
                        padding: "0 4px",
                        boxSizing: "border-box",
                      }}
                    >
                      {incomingProfiles.length > 99
                        ? "99+"
                        : incomingProfiles.length}
                    </span>
                  )}
                </button>
              </React.Fragment>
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
            {friendRequestNotice && (
              <div
                style={{
                  background: "#e8f5e9",
                  color: "#256b35",
                  padding: "14px",
                  borderRadius: "10px",
                  marginBottom: "15px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <strong>🔔 {friendRequestNotice}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setFriendRequestNotice("");
                    setActivePage("Arkadaşlar");
                  }}
                >
                  Görüntüle
                </button>
              </div>
            )}
            {/* ANA AKIŞ */}
            {activePage === "Akış" && (
              <div className="feed">
                <div className="feed-tabs-bar">
                  <button
                    type="button"
                    onClick={() => setFeedTab("community")}
                    className={`feed-tab-btn ${
                      feedTab === "community" ? "active" : ""
                    }`}
                  >
                    <span>🌍 Topluluk</span>
                    <small>Herkesin paylaşımları</small>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedTab("friends")}
                    className={`feed-tab-btn ${
                      feedTab === "friends" ? "active" : ""
                    }`}
                  >
                    <span>👥 Arkadaşlarım</span>
                    <small>Sadece arkadaşların</small>
                  </button>
                </div>

                <form onSubmit={createPost} className="composer-card">
                  <h3>🐺 Aklından neler geçiyor?</h3>
                  <textarea
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    placeholder="Bir şeyler paylaş..."
                    rows={4}
                    required
                  />
                  <div className="composer-footer">
                    <button
                      type="submit"
                      disabled={loading || !postText.trim()}
                      className="composer-submit"
                    >
                      {loading ? "Paylaşılıyor..." : "📢 Paylaş"}
                    </button>
                  </div>
                </form>

                <h3>
                  {feedTab === "community"
                    ? "🌍 Topluluk Paylaşımları"
                    : "👥 Arkadaşlarımın Paylaşımları"}
                </h3>
                {postsLoading && <p>Gönderiler yükleniyor...</p>}
                {!postsLoading && visiblePosts.length === 0 && (
                  <div className="empty-feed">
                    <span>🐺</span>
                    <h3>
                      {feedTab === "community"
                        ? "Henüz paylaşım yok."
                        : "Arkadaşlarının henüz paylaşımı yok."}
                    </h3>
                    <p>
                      {feedTab === "community"
                        ? "İlk paylaşımı sen yap!"
                        : "Arkadaşların paylaşım yaptığında burada görebileceksin."}
                    </p>
                  </div>
                )}
                {visiblePosts.map(renderPost)}
              </div>
            )}

            {/* PROFİLİM */}
            {activePage === "Profilim" && (
              <div className="profile-page">
                <div className="profile-card">
                  <div className="profile-left">
                    <div className="profile-avatar-wrapper">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt="Profil fotoğrafı"
                          className="profile-avatar-image"
                        />
                      ) : (
                        <div className="profile-avatar-placeholder">
                          🐺
                        </div>
                      )}
                    </div>
                    <h2>
                      {profile?.first_name || user.user_metadata?.first_name}{" "}
                      {profile?.last_name || user.user_metadata?.last_name}
                    </h2>
                    <p className="profile-username">
                      @{getUsername()}
                    </p>
                  </div>
                  <div className="avatar-controls">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      onChange={uploadAvatar}
                      style={{ display: "none" }}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={avatarLoading}
                    >
                      {avatarLoading
                        ? "İşleniyor..."
                        : profile?.avatar_url
                          ? "📷 Fotoğrafı Değiştir"
                          : "📷 Fotoğraf Ekle"}
                    </button>
                    {profile?.avatar_url && (
                      <button
                        type="button"
                        onClick={removeAvatar}
                        disabled={avatarLoading}
                      >
                        🗑️ Fotoğrafı Kaldır
                      </button>
                    )}
                  </div>
                </div>
                <div className="feed">
                  <h3>📢 Paylaşımlarım</h3>
                  {posts.filter((p) => p.user_id === user.id).length === 0
                    ? <p>Henüz bir paylaşım yapmadınız.</p>
                    : posts
                        .filter((p) => p.user_id === user.id)
                        .map(renderPost)}
                </div>
              </div>
            )}

            {/* BAŞKA BİR ÜYENİN PROFİLİ */}
            {activePage === "ÜyeProfili" && (
              <div className="profile-page">
                <button
                  type="button"
                  onClick={() => {
                    setViewedProfile(null);
                    setActivePage("Akış");
                  }}
                >
                  ← Akışa Dön
                </button>
                {viewedProfileLoading ? (
                  <p>Profil yükleniyor...</p>
                ) : viewedProfile ? (
                  <>
                    <div className="profile-card">
                      <div className="profile-left">
                        <div className="profile-avatar-wrapper">
                          {viewedProfile.avatar_url ? (
                            <img
                              src={viewedProfile.avatar_url}
                              alt="Profil fotoğrafı"
                            />
                          ) : (
                            <div>🐺</div>
                          )}
                        </div>
                        <h2>
                          {viewedProfile.first_name || ""}{" "}
                          {viewedProfile.last_name || ""}
                        </h2>
                        <p className="profile-username">
                          @{viewedProfile.username || ""}
                        </p>
                      </div>
                    </div>
                    <div className="feed">
                      <h3>📢 Gönderileri</h3>
                      {posts.filter(
                        (post) => post.user_id === viewedProfile.id
                      ).length === 0 ? (
                        <p>Bu kullanıcının henüz gönderisi bulunmuyor.</p>
                      ) : (
                        posts
                          .filter(
                            (post) => post.user_id === viewedProfile.id
                          )
                          .map(renderPost)
                      )}
                    </div>
                  </>
                ) : (
                  <p>Profil bilgileri bulunamadı.</p>
                )}
              </div>
            )}

            {/* ÖZEL MESAJLAR */}
            {activePage === "Mesajlar" && (
              <div className="dm-shell">
                <div className="dm-card">
                  <h3>💬 Özel Mesajlar</h3>
                  {incomingNotice && (
                    <div
                      style={{
                        background: "#e8f5e9",
                        color: "#2e7d32",
                        padding: "10px 14px",
                        borderRadius: "10px",
                        marginBottom: "12px",
                        fontWeight: 600,
                      }}
                    >
                      {incomingNotice}
                    </div>
                  )}
                  <p style={{ marginBottom: "14px", color: "#68746c" }}>
                    Arkadaşlarından biriyle sohbet etmeye başla.
                  </p>
                  {friendProfiles.length === 0 ? (
                    <p>Henüz arkadaşın bulunmuyor.</p>
                  ) : (
                    friendProfiles.map((friend) => (
                      <div className="dm-friend-row" key={friend.id}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong>
                            {friend.first_name} {friend.last_name}
                          </strong>
                          <p style={{ margin: "2px 0 0", color: "#68746c" }}>
                            @{friend.username}
                          </p>
                        </div>
                        {unreadBySender[friend.id] > 0 && (
                          <span className="chat-unread-badge">
                            {unreadBySender[friend.id] > 99
                              ? "99+"
                              : unreadBySender[friend.id]}
                          </span>
                        )}
                        <button
                          type="button"
                          className="dm-open-btn"
                          onClick={() => {
                            setSelectedFriend(friend);
                            setMessages([]);
                            setDeleteMode(false);
                            setIncomingNotice("");
                            loadMessages(friend.id);
                          }}
                        >
                          💬 Mesaj Gönder
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {selectedFriend && (
                  <div className="dm-card">
                    <div className="dm-thread-header">
                      <div>
                        <h3 style={{ margin: 0 }}>
                          💬 {selectedFriend.first_name}{" "}
                          {selectedFriend.last_name}
                        </h3>
                        <small style={{ color: "#68746c" }}>
                          @{selectedFriend.username}
                        </small>
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="dm-delete-box-btn"
                          onClick={() => deleteConversation(selectedFriend.id)}
                        >
                          🗑️ Kutuyu Sil
                        </button>
                        <button
                          type="button"
                          className={`dm-toggle-delete-btn ${deleteMode ? "active" : ""}`}
                          onClick={() => setDeleteMode((prev) => !prev)}
                        >
                          {deleteMode ? "✕ İptal" : "✂️ Mesajı Sil"}
                        </button>
                        <button
                          type="button"
                          className="chat-back-button"
                          onClick={() => {
                            setSelectedFriend(null);
                            setMessages([]);
                            setDeleteMode(false);
                          }}
                        >
                          ← Sohbeti Kapat
                        </button>
                      </div>
                    </div>

                    <div className="dm-messages-box">
                      {messagesLoading ? (
                        <p>Mesajlar yükleniyor...</p>
                      ) : messages.length === 0 ? (
                        <p>Henüz mesaj yok. İlk mesajı sen gönder!</p>
                      ) : (
                        messages.map((msg) => {
                          const isMine = msg.sender_id === user.id;
                          return (
                            <div
                              key={msg.id}
                              className={`dm-message-row ${isMine ? "mine" : "theirs"}`}
                            >
                              <div className={`dm-bubble ${isMine ? "mine" : "theirs"}`}>
                                <p>{msg.content}</p>
                                <div className="msg-meta-row">
                                  <small>
                                    {new Date(msg.created_at).toLocaleTimeString(
                                      "tr-TR",
                                      { hour: "2-digit", minute: "2-digit" }
                                    )}
                                    {isMine && msg.read_at ? " ✓✓" : ""}
                                  </small>
                                </div>
                              </div>
                              {deleteMode && (
                                <div className="dm-message-actions">
                                  <button
                                    type="button"
                                    className="dm-action-btn"
                                    onClick={() => deleteMessageForMe(msg)}
                                  >
                                    Kendinden sil
                                  </button>
                                  {isMine && (
                                    <button
                                      type="button"
                                      className="dm-action-btn danger"
                                      onClick={() => deleteMessageForEveryone(msg)}
                                    >
                                      Herkesten sil
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    <form onSubmit={sendMessage} className="dm-input-bar">
                      <input
                        type="text"
                        placeholder="Mesajını yaz..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                      />
                      <button
                        type="submit"
                        disabled={sendingMessage || !messageText.trim()}
                      >
                        {sendingMessage ? "..." : "📩 Gönder"}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ARKADAŞLAR */}
            {activePage === "Arkadaşlar" && (
              <div className="friends-page">
                <div className="feed">
                  <h3>👥 Üye Ara</h3>
                  <div className="member-search-box">
                    <input
                      type="text"
                      placeholder="Kullanıcı adı yaz..."
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          searchMembers();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="member-search-btn"
                      onClick={searchMembers}
                      disabled={searchLoading}
                    >
                      {searchLoading ? "Aranıyor..." : "🔍 Ara"}
                    </button>
                  </div>
                  {searchLoading && <p>Üyeler aranıyor...</p>}
                  {!searchLoading &&
                    searchResults.map((member) => {
                      const existing = friendships.find(
                        (item) =>
                          (item.requester_id === user.id &&
                            item.receiver_id === member.id) ||
                          (item.requester_id === member.id &&
                            item.receiver_id === user.id)
                      );
                      return (
                        <div className="member-result-card" key={member.id}>
                          <div className="member-result-meta">
                            <strong>
                              {member.first_name} {member.last_name}
                            </strong>
                            <p style={{ margin: "2px 0 0", color: "#68746c" }}>
                              @{member.username}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="member-action-btn"
                            onClick={() => sendFriendRequest(member.id)}
                            disabled={friendActionLoading || !!existing}
                          >
                            {existing
                              ? existing.status === "accepted"
                                ? "✓ Arkadaşınız"
                                : existing.requester_id === user.id
                                  ? "⌛ İstek Gönderildi"
                                  : "⌛ Gelen İstek"
                              : "➕ Arkadaş Ekle"}
                          </button>
                        </div>
                      );
                    })}
                  {!searchLoading &&
                    memberSearch.trim() &&
                    searchResults.length === 0 && (
                      <p style={{ color: "#68746c" }}>Üye bulunamadı.</p>
                    )}
                </div>

                {/* ARKADAŞLARIM */}
                <div className="feed">
                  <h3>👥 Arkadaşlarım</h3>
                  {friendProfiles.length === 0 ? (
                    <p>Henüz arkadaşınız bulunmuyor.</p>
                  ) : (
                    friendProfiles.map((friend) => (
                      <div
                        className="comment-item"
                        key={friend.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <strong>
                            {friend.first_name} {friend.last_name}
                          </strong>
                          <p>@{friend.username}</p>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              marginTop: "5px",
                              fontSize: "12px",
                              color: isOnline(friend.last_seen_at)
                                ? "#16a34a"
                                : "#888",
                            }}
                          >
                            <span
                              style={{
                                width: "9px",
                                height: "9px",
                                borderRadius: "50%",
                                background: isOnline(friend.last_seen_at)
                                  ? "#22c55e"
                                  : "#9ca3af",
                                display: "inline-block",
                              }}
                            />
                            {formatLastSeen(friend.last_seen_at)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFriend(friend.id)}
                        >
                          🗑️ Arkadaşı Sil
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* GELEN ARKADAŞLIK İSTEKLERİ */}
                <div className="feed">
                  <h3>📩 Gelen Arkadaşlık İstekleri</h3>
                  {incomingProfiles.length === 0 ? (
                    <p>Bekleyen arkadaşlık isteğiniz yok.</p>
                  ) : (
                    incomingProfiles.map((profile) => (
                      <div className="comment-item" key={profile.id}>
                        <strong>
                          {profile.first_name} {profile.last_name}
                        </strong>
                        <p>@{profile.username}</p>
                        <button
                          type="button"
                          onClick={() =>
                            respondFriendRequest(profile.id, "accepted")
                          }
                        >
                          ✅ Kabul Et
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            respondFriendRequest(profile.id, "rejected")
                          }
                        >
                          ❌ Reddet
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* GÖNDERDİĞİM İSTEKLER */}
                <div className="feed">
                  <h3>📨 Gönderdiğim İstekler</h3>
                  {friendships.filter(
                    (item) =>
                      item.requester_id === user.id &&
                      item.status === "pending"
                  ).length === 0 ? (
                    <p>Bekleyen gönderilmiş isteğiniz yok.</p>
                  ) : (
                    friendships
                      .filter(
                        (item) =>
                          item.requester_id === user.id &&
                          item.status === "pending"
                      )
                      .map((item) => {
                        const target = searchResults.find(
                          (member) => member.id === item.receiver_id
                        );
                        return (
                          <div className="comment-item" key={item.id}>
                            <p>
                              {target
                                ? `@${target.username}`
                                : "Bekleyen arkadaşlık isteği"}
                            </p>
                            <button
                              type="button"
                              onClick={() => cancelFriendRequest(item.id)}
                              disabled={friendActionLoading}
                            >
                              İsteği İptal Et
                            </button>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            {/* BİLDİRİMLER */}
            {activePage === "Bildirimler" && (
              <div className="friends-page">
                <div className="feed">
                  <h3>🔔 Bildirimler</h3>
                  <div
                    style={{
                      padding: "15px",
                      background: "#f4f5f7",
                      borderRadius: "10px",
                      marginBottom: "15px",
                    }}
                  >
                    <h4>🖥️ Tarayıcı Bildirimleri</h4>
                    <p>
                      Arkadaşlık istekleri geldiğinde tarayıcından
                      bildirim almak için izin verebilirsin.
                    </p>
                    {notificationPermission === "granted" ? (
                      <p style={{ color: "green" }}>
                        ✅ Tarayıcı bildirimleri etkin.
                      </p>
                    ) : notificationPermission === "denied" ? (
                      <p>
                        Tarayıcı bildirimleri engellenmiş.
                        Tarayıcı ayarlarından izin vermen gerekiyor.
                      </p>
                    ) : notificationPermission === "unsupported" ? (
                      <p>Bu tarayıcı bildirimleri desteklemiyor.</p>
                    ) : (
                      <button
                        type="button"
                        onClick={requestBrowserNotificationPermission}
                      >
                        🔔 Bildirimleri Etkinleştir
                      </button>
                    )}
                  </div>
                  <h3>📩 Arkadaşlık İstekleri</h3>
                  {incomingProfiles.length === 0 ? (
                    <p>Şu anda yeni bir arkadaşlık isteğin yok. 🐺</p>
                  ) : (
                    incomingProfiles.map((person) => (
                      <div
                        className="comment-item"
                        key={person.id}
                      >
                        <strong>
                          {person.first_name} {person.last_name}
                        </strong>
                        <p>@{person.username}</p>
                        <button
                          type="button"
                          onClick={() =>
                            respondFriendRequest(person.id, "accepted")
                          }
                        >
                          ✅ Kabul Et
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            respondFriendRequest(person.id, "rejected")
                          }
                        >
                          ❌ Reddet
                        </button>
                      </div>
                    ))
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePage("Arkadaşlar")}
                    style={{ marginTop: "15px" }}
                  >
                    👥 Arkadaşlar Sayfasına Git
                  </button>
                </div>
              </div>
            )}

            {/* DİĞER BÖLÜMLER */}
            {activePage !== "Akış" &&
              activePage !== "Profilim" &&
              activePage !== "Arkadaşlar" &&
              activePage !== "Mesajlar" &&
              activePage !== "Bildirimler" &&
              activePage !== "ÜyeProfili" &&
              activePage !== "Kültürümüz" &&
              activePage !== "Köylerimiz" &&
              activePage !== "Hakkımızda" && (
                <div className="coming-soon">
                  <div>🐺</div>
                  <h2>{activePage}</h2>
                  <p>Bu bölüm üzerinde çalışıyoruz.</p>
                  <button
                    type="button"
                    onClick={() => setActivePage("Akış")}
                  >
                    Ana Akışa Dön
                  </button>
                </div>
              )}
            {message && (
              <p className="auth-message">{message}</p>
            )}
          </main>
          <button
            type="button"
            className="chat-panel-toggle"
            onClick={() => setChatPanelOpen((prev) => !prev)}
          >
            💬 Sohbet
            {unreadCount > 0 && (
              <span className="chat-toggle-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          <aside
            className={`social-right chat-panel ${
              chatPanelOpen ? "chat-panel-open" : "chat-panel-closed"
            }`}
          >
            <div className="chat-panel-header">
              <div>
                <small>Arkadaşların</small>
              </div>
              <button
                type="button"
                onClick={() => setChatPanelOpen(false)}
                aria-label="Sohbet panelini kapat"
              >
                ✕
              </button>
            </div>
            {selectedFriend ? (
              <div className="chat-panel-conversation">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "6px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    type="button"
                    className="chat-back-button"
                    onClick={() => {
                      setSelectedFriend(null);
                      setMessages([]);
                      setDeleteMode(false);
                    }}
                  >
                    ← Arkadaşlar
                  </button>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="dm-delete-box-btn"
                      onClick={() => deleteConversation(selectedFriend.id)}
                    >
                      🗑️ Kutuyu Sil
                    </button>
                    <button
                      type="button"
                      className={`dm-toggle-delete-btn ${deleteMode ? "active" : ""}`}
                      onClick={() => setDeleteMode((prev) => !prev)}
                    >
                      {deleteMode ? "✕ İptal" : "✂️ Mesajı Sil"}
                    </button>
                  </div>
                </div>
                <div className="chat-friend-heading">
                  <strong>
                    {selectedFriend.first_name} {selectedFriend.last_name}
                  </strong>
                  <small>@{selectedFriend.username}</small>
                </div>
                <div className="chat-panel-messages">
                  {messagesLoading ? (
                    <p>Mesajlar yükleniyor...</p>
                  ) : messages.length === 0 ? (
                    <p>Henüz mesaj yok. İlk mesajı sen gönder!</p>
                  ) : (
                    messages.map((msg) => {
                      const isMine = msg.sender_id === user.id;
                      return (
                        <div
                          key={msg.id}
                          className={`dm-message-row ${isMine ? "mine" : "theirs"}`}
                        >
                          <div
                            className={
                              isMine
                                ? "chat-message mine"
                                : "chat-message theirs"
                            }
                          >
                            <p>{msg.content}</p>
                            <small>
                              {new Date(msg.created_at).toLocaleTimeString(
                                "tr-TR",
                                { hour: "2-digit", minute: "2-digit" }
                              )}
                              {isMine && msg.read_at ? " ✓✓" : ""}
                            </small>
                          </div>
                          {deleteMode && (
                            <div className="dm-message-actions">
                              <button
                                type="button"
                                className="dm-action-btn"
                                onClick={() => deleteMessageForMe(msg)}
                              >
                                Kendinden sil
                              </button>
                              {isMine && (
                                <button
                                  type="button"
                                  className="dm-action-btn danger"
                                  onClick={() => deleteMessageForEveryone(msg)}
                                >
                                  Herkesten sil
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
                <form
                  className="chat-panel-form"
                  onSubmit={sendMessage}
                >
                  <input
                    type="text"
                    placeholder="Mesajını yaz..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onFocus={(e) => {
                      setTimeout(() => {
                        e.target.scrollIntoView({ behavior: "smooth", block: "nearest" });
                      }, 250);
                    }}
                  />
                  <button
                    type="submit"
                    disabled={sendingMessage || !messageText.trim()}
                  >
                    {sendingMessage ? "..." : "➤"}
                  </button>
                </form>
              </div>
            ) : (
              <div className="chat-panel-friends">
                {friendProfiles.length === 0 ? (
                  <p>Henüz arkadaşın bulunmuyor.</p>
                ) : (
                  friendProfiles.map((friend) => (
                    <button
                      type="button"
                      className="chat-friend-item"
                      key={friend.id}
                      onClick={() => {
                        setSelectedFriend(friend);
                        setMessages([]);
                        setDeleteMode(false);
                        loadMessages(friend.id);
                      }}
                    >
                      <span className="chat-friend-avatar">🐺</span>
                      <span className="chat-friend-info">
                        <strong>
                          {friend.first_name} {friend.last_name}
                        </strong>
                        <small>
                          {isOnline(friend.last_seen_at)
                            ? "🟢 Çevrimiçi"
                            : "⚪ " + formatLastSeen(friend.last_seen_at)}
                        </small>
                      </span>
                      {unreadBySender[friend.id] > 0 && (
                        <span className="chat-unread-badge">
                          {unreadBySender[friend.id] > 99
                            ? "99+"
                            : unreadBySender[friend.id]}
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // GİRİŞ / VİTRİN EKRANI (YENİ DÜZEN)
  return (
    <div className="daskup-landing">
      {/* SAĞ DİKEY ÇEÇEN BAYRAĞI ŞERİDİ */}
      <aside className="daskup-flag-rail" aria-label="Çeçenistan Bayrağı Şeridi">
        <div className="daskup-flag-stripes">
          <span className="flag-stripe-green-main" />
          <span className="flag-stripe-white-inner" />
          <span className="flag-stripe-red" />
          <span className="flag-stripe-white-outer" />
          <span className="flag-stripe-green-edge" />
        </div>
      </aside>

      {/* SOL LOGO + ÜST İKONLU MENÜ */}
      <header className="daskup-topbar">
        <a href="#anasayfa" className="daskup-brand-left">
          <img
            src="/cecen-logo.png.png"
            alt="ÇEÇEN DASKÜP Bozkurt Logosu"
            className="daskup-brand-logo"
          />
          <div className="daskup-brand-text">
            <p className="daskup-brand-subtitle">
              <span>Çeçen Dayanışma,</span>
              <span>Sosyal ve Kültürel Platform</span>
            </p>
          </div>
        </a>

        <nav className="daskup-top-nav" aria-label="Ana Menü">
          <a
            href="/koylerimiz"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              openPublicPage("/koylerimiz");
            }}
          >
            <span className="daskup-nav-icon">🏘️</span>
            <span>Köylerimiz</span>
          </a>
          <a
            href="/kulturumuz"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              openPublicPage("/kulturumuz");
            }}
          >
            <span className="daskup-nav-icon">🏛️</span>
            <span>Kültürümüz</span>
          </a>
          <a
            href="/hakkimizda"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              openPublicPage("/hakkimizda");
            }}
          >
            <span className="daskup-nav-icon">ℹ️</span>
            <span>Hakkımızda</span>
          </a>
          <a
            href="/iletisim"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              openPublicPage("/iletisim");
            }}
          >
            <span className="daskup-nav-icon">✉️</span>
            <span>İletişim</span>
          </a>
          <a
            href="#uyelik"
            className="daskup-nav-item daskup-nav-login"
            onClick={(e) => {
              e.preventDefault();
              scrollToAuth("login");
            }}
          >
            <span className="daskup-nav-icon">🔐</span>
            <span>Üye Girişi</span>
          </a>
        </nav>
      </header>

      {showAbout && (
        <div
          onClick={closePublicModal}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              background: "#fff",
              width: "100%",
              maxWidth: "850px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: "16px",
              padding: "30px",
              boxSizing: "border-box",
            }}
          >
            <button
              type="button"
              onClick={closePublicModal}
              style={{
                position: "sticky",
                top: 0,
                float: "right",
                background: "#c62828",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "9px 15px",
                cursor: "pointer",
                fontWeight: "bold",
                zIndex: 2,
              }}
            >
              ✕ Kapat
            </button>
            {hakkimizdaIcerigi}
          </div>
        </div>
      )}

      {showCulture && (
        <div
          onClick={closePublicModal}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              background: "#fff",
              width: "100%",
              maxWidth: "850px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: "16px",
              padding: "30px",
              boxSizing: "border-box",
            }}
          >
            <button
              type="button"
              onClick={closePublicModal}
              style={{
                position: "sticky",
                top: 0,
                float: "right",
                background: "#c62828",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "9px 15px",
                cursor: "pointer",
                fontWeight: "bold",
                zIndex: 2,
              }}
            >
              ✕ Kapat
            </button>
            {kulturumuzIcerigi}
          </div>
        </div>
      )}

      {showContact && (
        <div
          onClick={closePublicModal}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              background: "#fff",
              width: "100%",
              maxWidth: "850px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: "16px",
              padding: "30px",
              boxSizing: "border-box",
            }}
          >
            <button
              type="button"
              onClick={closePublicModal}
              style={{
                position: "sticky",
                top: 0,
                float: "right",
                background: "#c62828",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "9px 15px",
                cursor: "pointer",
                fontWeight: "bold",
                zIndex: 2,
              }}
            >
              ✕ Kapat
            </button>
            {iletisimIcerigi}
          </div>
        </div>
      )}

      {showVillages && (
        <div
          onClick={closePublicModal}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.7)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              background: "#fff",
              width: "100%",
              maxWidth: "1000px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: "16px",
              padding: "30px",
              boxSizing: "border-box",
            }}
          >
            <button
              type="button"
              onClick={closePublicModal}
              style={{
                position: "sticky",
                top: 0,
                float: "right",
                background: "#c62828",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                padding: "9px 15px",
                cursor: "pointer",
                fontWeight: "bold",
                zIndex: 2,
              }}
            >
              ✕ Kapat
            </button>
            <h2>Köylerimiz</h2>
            <p>
              Köylerimizi keşfedin, kültürümüzü ve
              ortak değerlerimizi yaşatın.
            </p>
            {villageNoticeBox}
            <div className="koyler-grid">
              {villages.map((village, index) => (
                <div
                  className="koy-card"
                  key={index}
                  onClick={() => {
                    setSelectedVillage(village.name);
                    setActiveVillageModal(village);
                    setShowVillages(false);
                    setShowCultureNotice(false);
                    setShowVillageNotice(false);
                  }}
                >
                  <div className="koy-card-image">📷</div>
                  <h3>{village.name}</h3>
                  <p>{village.district} / {village.province}</p>
                  <span>Köyü Keşfet →</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeVillageModal && (
        <div
          onClick={() => setActiveVillageModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.75)",
            zIndex: 10000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "640px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: "18px",
              padding: "30px",
              boxSizing: "border-box",
              textAlign: "left",
              boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <h2 style={{ color: "#173b2b", margin: 0 }}>
                🏘️ {activeVillageModal.name} Köyü
              </h2>
              <button
                type="button"
                onClick={() => setActiveVillageModal(null)}
                style={{
                  background: "#c62828",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                ✕ Kapat
              </button>
            </div>

            <p style={{ color: "#547b65", fontWeight: "bold", marginBottom: "14px" }}>
              {activeVillageModal.district} / {activeVillageModal.province}
            </p>

            <p
              style={{
                lineHeight: "1.8",
                color: "#24352b",
                margin: 0,
                whiteSpace: "pre-line",
              }}
            >
              {activeVillageModal.summary ||
                `${activeVillageModal.name}, ${activeVillageModal.province} ilinin ${activeVillageModal.district} ilçesine bağlı Çeçen yerleşimlerinden biridir. Köyümüzün kuruluş süreci, göç geçmişi ve kültürel mirasına ait detaylı metinler burada yer alacaktır.`}
            </p>

            {activeVillageModal.source && (
              <p
                style={{
                  marginTop: "14px",
                  marginBottom: 0,
                  fontSize: "13px",
                  color: "#547b65",
                  lineHeight: "1.6",
                }}
              >
                <strong>Kaynakça:</strong> {activeVillageModal.source}
              </p>
            )}
          </div>
        </div>
      )}

      {activeCultureModal && (
        <div
          onClick={() => setActiveCultureModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.75)",
            zIndex: 10000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: "640px",
              maxHeight: "85vh",
              overflowY: "auto",
              borderRadius: "18px",
              padding: "30px",
              boxSizing: "border-box",
              textAlign: "left",
              boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <h2 style={{ color: "#173b2b", margin: 0 }}>
                🏛️ {activeCultureModal.name}
              </h2>
              <button
                type="button"
                onClick={() => setActiveCultureModal(null)}
                style={{
                  background: "#c62828",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                ✕ Kapat
              </button>
            </div>

            <p style={{ color: "#547b65", fontWeight: "bold", marginBottom: "14px" }}>
              {activeCultureModal.description}
            </p>

            {activeCultureModal.image && (
              <img
                src={encodeURI(activeCultureModal.image)}
                alt={activeCultureModal.name}
                style={{
                  width: "100%",
                  maxHeight: "260px",
                  objectFit: "cover",
                  borderRadius: "12px",
                  marginBottom: "14px",
                }}
              />
            )}

            <p
              style={{
                lineHeight: "1.8",
                color: "#24352b",
                margin: 0,
                whiteSpace: "pre-line",
              }}
            >
              {activeCultureModal.summary ||
                `${activeCultureModal.name} başlığına ait temel kültürel bilgiler ve açıklamalar burada yer alacaktır.`}
            </p>

            {activeCultureModal.source && (
              <p
                style={{
                  marginTop: "14px",
                  marginBottom: 0,
                  fontSize: "13px",
                  color: "#547b65",
                  lineHeight: "1.6",
                }}
              >
                <strong>Kaynakça:</strong> {activeCultureModal.source}
              </p>
            )}
          </div>
        </div>
      )}

      <main id="anasayfa" className="daskup-main">
        {/* ORTA FOTOĞRAFLI HERO + ÜYE GİRİŞİ + 4 GÖRSEL KART */}
        <section
          className="daskup-hero"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(7, 29, 16, 0.35) 0%, rgba(7, 29, 16, 0.88) 100%), url("${HERO_IMAGES.banner}")`,
          }}
        >
          <div className="daskup-hero-grid">
            <div className="daskup-hero-copy">
              <h2 className="daskup-welcome-heading">
                ÇEÇEN DASKÜP'E HOŞGELDİNİZ
              </h2>
              <p className="daskup-hero-desc">
                Kültürümüzü yaşatmak ve dayanışmamızı güçlendirmek için buradayız.
                Paylaşımlarda bulunun, arkadaşlarınızı ekleyin ve köylerimizden
                haberdar olun.
              </p>
              <strong>Birlikte Daha Güçlüyüz</strong>
            </div>

            <div id="uyelik" className="auth-card daskup-hero-auth">
              <div className="auth-icon">🐺</div>
              <h2>
                {mode === "login" ? "Hoş Geldiniz" : "Aramıza Katıl"}
              </h2>
              <p className="auth-description">
                {mode === "login"
                  ? "Hesabınıza giriş yaparak topluluğumuza katılın."
                  : "ÇEÇEN DASKÜP ailesine ücretsiz katılın."}
              </p>
              <form onSubmit={handleAuth} className="auth-form">
                {mode === "register" && (
                  <>
                    <input
                      type="text"
                      placeholder="Adınız"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Soyadınız"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Kullanıcı adı (3-20 karakter)"
                      value={username}
                      onChange={(e) =>
                        setUsername(
                          e.target.value.toLowerCase()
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
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Şifreniz (en az 6 karakter)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
                {mode === "register" && (
                  <div className="password-field">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Şifrenizi tekrar girin"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((prev) => !prev)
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
                    : mode === "login" ? "GİRİŞ YAP" : "ÜYE OL"}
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
                    setMode((prev) =>
                      prev === "login" ? "register" : "login"
                    );
                    setMessage("");
                    setPassword("");
                    setConfirmPassword("");
                  }}
                >
                  {mode === "login" ? "Ücretsiz Üye Ol" : "Giriş Yap"}
                </button>
              </div>
              {mode === "login" && (
                <button
                  type="button"
                  className="forgot-password"
                  onClick={handlePasswordReset}
                >
                  Şifremi Unuttum
                </button>
              )}
            </div>
          </div>

          {/* ALT 3 ÇEÇEN KÜLTÜRÜ FOTOĞRAF KARTI (YAZISIZ) */}
          <div className="daskup-photo-cards daskup-photo-cards--three">
            <div
              className="daskup-photo-card"
              style={{ backgroundImage: `url("${encodeURI("/cecendansı.webp")}")` }}
              aria-label="Çeçen halk dansı"
            />
            <div
              className="daskup-photo-card"
              style={{ backgroundImage: `url("${encodeURI("/manzara.webp")}")` }}
              aria-label="Kafkas dağları ve manzara"
            />
            <div
              className="daskup-photo-card"
              style={{ backgroundImage: `url("${encodeURI("/seyhşamil.webp")}")` }}
              aria-label="Şeyh Şamil, kurt ve Çeçen bayrağı"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
