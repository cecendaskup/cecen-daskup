import React, { useState, useEffect, useRef, useMemo } from "react";
import { supabase } from "./supabase";
import "./style.css";
 
const HERO_BANNER = "/hero-kafkasya.jpg";
const SITE_ORIGIN = "https://cecen-daskup.bayammelik.workers.dev";
const E2EE_STORAGE_PREFIX = "daskup_e2ee_priv_";
const ADMIN_EMAILS = ["melik_bozkurt_58@hotmail.com"];
const ADMIN_USERNAMES = ["melikbayam"];
 
const VILLAGES_DATA = [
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
      "DergiPark ('Kafkasya'dan Muş Yöresine Göçler ve Göçmenlerin İskânı'); T.C. Muş Valiliği; ilgili göç kayıtları.",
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
    source:
      "T.C. Şarkışla Kaymakamlığı; Sivas İl Kültür ve Turizm Müdürlüğü; JOMISS ('Çeçenlerin Kırım Savaşı Sonrası Sivas Vilayetine Göç ve İskânları'); Jineps Gazetesi ('Vaynakhların Osmanlı'ya sürgünü', 1 Haziran 2021); Deniz Karakurt ('Bozkurt Köyünün Kuruluşu' yerel derlemesi).",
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
 
const CULTURE_ITEMS = [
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
];
 
const MENU_ITEMS = [
  { icon: "🏠", name: "Akış", path: "/akis" },
  { icon: "👤", name: "Profilim", path: "/profilim" },
  { icon: "👥", name: "Arkadaşlar", path: "/arkadaslar" },
  { icon: "💬", name: "Mesajlar", path: "/mesajlar" },
  { icon: "🔔", name: "Bildirimler", path: "/bildirimler" },
  { icon: "⚙️", name: "Ayarlar", path: "/ayarlar" },
  { icon: "🛡️", name: "Yönetici Paneli", path: "/yonetici-paneli" },
  { icon: "🏘️", name: "Köylerimiz", path: "/koylerimiz" },
  { icon: "ℹ️", name: "Hakkımızda", path: "/hakkimizda" },
  { icon: "❤️", name: "Kültürümüz", path: "/kulturumuz" },
  { icon: "🖼️", name: "Fotoğraf Galerisi" },
  { icon: "📢", name: "Duyurular" },
  { icon: "🤝", name: "Topluluğumuz" },
  { icon: "📜", name: "Kurallar", path: "/topluluk-kurallari" },
];
 
const MENU_BUTTON_STYLE = {
  display: "block",
  width: "100%",
  padding: "10px",
  textAlign: "left",
  border: "none",
  background: "transparent",
  cursor: "pointer",
  borderRadius: "5px",
};
 
const FRIEND_ACTION_ROW_STYLE = {
  display: "flex",
  gap: "10px",
  marginTop: "10px",
  flexWrap: "wrap",
};
 
const ACCEPT_BTN_STYLE = {
  padding: "9px 18px",
  borderRadius: "999px",
  border: "none",
  background: "#173b2b",
  color: "#ffffff",
  fontWeight: 600,
  fontSize: "0.88rem",
  cursor: "pointer",
  boxShadow: "0 2px 6px rgba(23, 59, 43, 0.18)",
};
 
const REJECT_BTN_STYLE = {
  padding: "9px 18px",
  borderRadius: "999px",
  border: "1.5px solid #f0c2c2",
  background: "#fff5f5",
  color: "#b42318",
  fontWeight: 600,
  fontSize: "0.88rem",
  cursor: "pointer",
};
 
const GO_FRIENDS_BTN_STYLE = {
  marginTop: "12px",
  padding: "10px 20px",
  borderRadius: "999px",
  border: "1.5px solid #173b2b",
  background: "#f7faf8",
  color: "#173b2b",
  fontWeight: 600,
  fontSize: "0.9rem",
  cursor: "pointer",
};
 
function toUrlSlug(text = "") {
  return text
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
}
 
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
 
function extractReportedUsername(targetText = "") {
  const match = String(targetText).match(/@([a-zA-Z0-9_]+)/);
  return match ? match[1].toLowerCase() : "";
}
 
function extractReportedPostId(targetText = "") {
  const match = String(targetText).match(/#gonderi-([^?\s#&]+)/);
  if (!match) return "";
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}
 
export default function App() {
  const [mode, setMode] = useState("login");
  const [showSocialMedia, setShowSocialMedia] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showCulture, setShowCulture] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showVillages, setShowVillages] = useState(false);
  const [showCommunityRules, setShowCommunityRules] = useState(false);
  const [settingsDrawerOpen, setSettingsDrawerOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState("Hesap");
  const [settingsCurrentPassword, setSettingsCurrentPassword] = useState("");
  const [settingsNewPassword, setSettingsNewPassword] = useState("");
  const [settingsConfirmPassword, setSettingsConfirmPassword] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [defaultPostVisibility, setDefaultPostVisibility] = useState("public");
  const [reportTarget, setReportTarget] = useState("");
  const [reportReason, setReportReason] = useState("Terör / Şiddet");
  const [reportDescription, setReportDescription] = useState("");
  const [reportSending, setReportSending] = useState(false);
  const [reportFeedback, setReportFeedback] = useState("");
  const [myReports, setMyReports] = useState([]);
  const [myReportsLoading, setMyReportsLoading] = useState(false);
  const [myReportsError, setMyReportsError] = useState("");
 
  // Admin panel state
  const [adminReports, setAdminReports] = useState([]);
  const [adminReportsLoading, setAdminReportsLoading] = useState(false);
  const [adminReportsError, setAdminReportsError] = useState("");
  const [adminStatusFilter, setAdminStatusFilter] = useState("active");
  const [adminReportPage, setAdminReportPage] = useState(0);
  const ADMIN_REPORTS_PER_PAGE = 20;
  const [selectedAdminReport, setSelectedAdminReport] = useState(null);
  const [adminActionBusyId, setAdminActionBusyId] = useState(null);
  const [adminFeedback, setAdminFeedback] = useState("");
  const [targetHistorySearch, setTargetHistorySearch] = useState("");
  const [sanctionModalReport, setSanctionModalReport] = useState(null);
  const [sanctionType, setSanctionType] = useState("warning");
  const [sanctionReason, setSanctionReason] = useState("");
  const [sanctionSubmitting, setSanctionSubmitting] = useState(false);
 
  const [deleteMode, setDeleteMode] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileQuickPanel, setMobileQuickPanel] = useState(null);
  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    if (!isMobile || (!dockOpen && mobileQuickPanel !== "friends")) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [dockOpen, mobileQuickPanel]);

  const [dockDeleteMode, setDockDeleteMode] = useState(false);
  const [dockMessageText, setDockMessageText] = useState("");
  const [dockSending, setDockSending] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
 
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
  const [viewedProfile, setViewedProfile] = useState(null);
  const [profileUsernameFromUrl, setProfileUsernameFromUrl] = useState("");
  const [viewedProfileLoading, setViewedProfileLoading] = useState(false);
  const [viewedProfileFriendCount, setViewedProfileFriendCount] = useState(null);
  const [friendListModalUser, setFriendListModalUser] = useState(null);
  const [friendListModalProfiles, setFriendListModalProfiles] = useState([]);
  const [friendListModalLoading, setFriendListModalLoading] = useState(false);
  const [friendListModalError, setFriendListModalError] = useState("");
  const [avatarLoading, setAvatarLoading] = useState(false);
  const avatarInputRef = useRef(null);
  const [authReady, setAuthReady] = useState(false);
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postText, setPostText] = useState("");
  const [postVisibility, setPostVisibility] = useState("public");
  const [postImageFile, setPostImageFile] = useState(null);
  const [postImagePreview, setPostImagePreview] = useState("");
  const [postImageUploading, setPostImageUploading] = useState(false);
  const postImageInputRef = useRef(null);
  const [commentTexts, setCommentTexts] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [busyLikes, setBusyLikes] = useState({});
  const [busyComments, setBusyComments] = useState({});
  const [activePage, setActivePage] = useState("Akış");
  const [activeVillageModal, setActiveVillageModal] = useState(null);
  const [activeCultureModal, setActiveCultureModal] = useState(null);
  const publicModalReturnPath = useRef(/^\/(?:koylerimiz|kulturumuz)(?:\/|$)|^\/(?:hakkimizda|iletisim|topluluk-kurallari)$/.test(window.location.pathname) ? "/" : (window.location.pathname || "/"));
 
  const [feedTab, setFeedTab] = useState("community");
  const [memberSearch, setMemberSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [friendships, setFriendships] = useState([]);
  const [friendProfiles, setFriendProfiles] = useState([]);
  const [friendActionLoading, setFriendActionLoading] = useState(false);
  const [incomingProfiles, setIncomingProfiles] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [e2eeKeys, setE2eeKeys] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadBySender, setUnreadBySender] = useState({});
  const [incomingNotice, setIncomingNotice] = useState("");
  const [friendRequestNotice, setFriendRequestNotice] = useState("");
  const [userNotifications, setUserNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const [notificationPermission, setNotificationPermission] = useState(
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "unsupported"
  );
  const [openMenu, setOpenMenu] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
 
  const isAdmin = useMemo(() => {
    const emailLower = String(user?.email || "").trim().toLowerCase();
    const profileUsername = String(profile?.username || "").trim().toLowerCase();
    const metaUsername = String(user?.user_metadata?.username || "").trim().toLowerCase();
    return (
      ADMIN_EMAILS.includes(emailLower) ||
      ADMIN_USERNAMES.includes(profileUsername) ||
      ADMIN_USERNAMES.includes(metaUsername)
    );
  }, [user, profile]);
 
  const villageBySlug = useMemo(() => {
    const map = new Map();
    VILLAGES_DATA.forEach((v) => {
      map.set(toUrlSlug(v.name), v);
    });
    return map;
  }, []);
 
  const cultureBySlug = useMemo(() => {
    const map = new Map();
    CULTURE_ITEMS.forEach((c) => {
      map.set(toUrlSlug(c.name), c);
    });
    return map;
  }, []);
 
  const syncRouteState = (rawPath = window.location.pathname) => {
    const normalized = rawPath.replace(/\/+$/, "") || "/";
    setShowVillages(false);
    setShowCulture(false);
    setShowAbout(false);
    setShowContact(false);
    setShowCommunityRules(false);
    setActiveVillageModal(null);
    setActiveCultureModal(null);
 
    if (normalized === "/koylerimiz") {
      setShowVillages(true);
      return "/koylerimiz";
    }
    if (normalized.startsWith("/koylerimiz/")) {
      const slug = normalized.slice("/koylerimiz/".length);
      const found = villageBySlug.get(slug) || null;
      setActiveVillageModal(found);
      return found ? `/koylerimiz/${slug}` : "/";
    }
    if (normalized === "/kulturumuz") {
      setShowCulture(true);
      return "/kulturumuz";
    }
    if (normalized.startsWith("/kulturumuz/")) {
      const slug = normalized.slice("/kulturumuz/".length);
      const found = cultureBySlug.get(slug) || null;
      setActiveCultureModal(found);
      return found ? `/kulturumuz/${slug}` : "/";
    }
    if (normalized === "/hakkimizda") {
      setShowAbout(true);
      return "/hakkimizda";
    }
    if (normalized === "/iletisim") {
      setShowContact(true);
      return "/iletisim";
    }
    if (normalized === "/topluluk-kurallari") {
  setShowCommunityRules(true);
  return "/topluluk-kurallari";
}
 
const authRoutes = { "/giris-yap": "login", "/uye-ol": "register" };
if (authRoutes[normalized]) {
  setShowSocialMedia(true);
  setProfileUsernameFromUrl("");
  setMode(authRoutes[normalized]);
  setMessage("");
  setShowAuthModal(true);
  return normalized;
}
const memberRoutes = {
  "/akis": "Akış", "/arkadaslar": "Arkadaşlar", "/mesajlar": "Mesajlar",
  "/bildirimler": "Bildirimler", "/ayarlar": "Ayarlar",
  "/yonetici-paneli": "Yönetici Paneli", "/profilim": "Profilim"
};
if (memberRoutes[normalized]) {
  setShowSocialMedia(true);
  setProfileUsernameFromUrl("");
  setActivePage(memberRoutes[normalized]);
  return normalized;
}
if (normalized.startsWith("/sosyalmedia/")) {
  setShowSocialMedia(true);
  const usernameFromPath = normalized.slice("/sosyalmedia/".length);
  setProfileUsernameFromUrl(decodeURIComponent(usernameFromPath));
  return normalized;
}
 
if (normalized === "/akis" || normalized === "/sosyalmedia") {
  setShowSocialMedia(true);
  setProfileUsernameFromUrl("");
  setActivePage("Akış");
  return normalized === "/sosyalmedia" ? "/akis" : normalized;
}
 
if (/^\/[a-zA-Z0-9_]+$/.test(normalized) && normalized !== "/") {
  setShowSocialMedia(true);
  setProfileUsernameFromUrl(decodeURIComponent(normalized.slice(1)));
  setActivePage("Profilim");
  return normalized;
}
setShowSocialMedia(false);
return "/";
}
  function navigateToPath(path) {
    const normalized = path.replace(/\/+$/, "") || "/";
    const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
    const isPublicModalPath = (value) =>
      value === "/koylerimiz" || value.startsWith("/koylerimiz/") ||
      value === "/kulturumuz" || value.startsWith("/kulturumuz/") ||
      ["/hakkimizda", "/iletisim", "/topluluk-kurallari"].includes(value);
    if (isPublicModalPath(normalized) && !isPublicModalPath(currentPath)) {
      publicModalReturnPath.current = currentPath;
    }
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, "", normalized);
    }
    syncRouteState(normalized);
  }
 
  function openVillageDetail(village) {
    navigateToPath(`/koylerimiz/${toUrlSlug(village.name)}`);
  }
 
  function openCultureDetail(culture) {
    navigateToPath(`/kulturumuz/${toUrlSlug(culture.name)}`);
  }
 
  function closePublicModal() {
    const returnPath = publicModalReturnPath.current || "/";
    navigateToPath(returnPath);
  }
 
  useEffect(() => {
    syncRouteState(window.location.pathname);
    const onPopState = () => syncRouteState(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [villageBySlug, cultureBySlug]);
 
useEffect(() => {
  if (!authReady || !profileUsernameFromUrl || !user?.id) return;
 
  let cancelled = false;
 
  const loadProfileFromUrl = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .ilike("username", profileUsernameFromUrl)
      .maybeSingle();
 
    if (cancelled) return;
 
    if (error) {
      console.error("URL profil yükleme hatası:", error);
      return;
    }
 
    if (data?.id) {
      await openUserProfile(data.id);
    } else {
      setMessage("Bu kullanıcı profili bulunamadı.");
    }
  };
 
  loadProfileFromUrl();
 
  return () => {
    cancelled = true;
  };
}, [authReady, profileUsernameFromUrl, user?.id]);
 
  useEffect(() => {
    const normalized = window.location.pathname.replace(/\/+$/, "") || "/";
    let title = "ÇEÇEN DASKÜP – Çeçen Köyleri, Kültürü ve Dayanışma";
    if (activeVillageModal) {
      title = `${activeVillageModal.name} Köyü | Köylerimiz | ÇEÇEN DASKÜP`;
    } else if (activeCultureModal) {
      title = `${activeCultureModal.name} | Kültürümüz | ÇEÇEN DASKÜP`;
    } else if (showVillages || normalized === "/koylerimiz") {
      title = "Köylerimiz | ÇEÇEN DASKÜP";
    } else if (showCulture || normalized === "/kulturumuz") {
      title = "Kültürümüz | ÇEÇEN DASKÜP";
    } else if (showAbout || normalized === "/hakkimizda") {
      title = "Hakkımızda | ÇEÇEN DASKÜP";
    } else if (showContact || normalized === "/iletisim") {
      title = "İletişim | ÇEÇEN DASKÜP";
    } else if (showCommunityRules || normalized === "/topluluk-kurallari") {
      title = "Topluluk Kuralları | ÇEÇEN DASKÜP";
    }
    document.title = title;
 
    const canonicalEl = document.getElementById("canonical-link");
    if (canonicalEl) {
      canonicalEl.setAttribute(
        "href",
        `${SITE_ORIGIN}${normalized === "/" ? "/" : normalized}`
      );
    }
  }, [
    showVillages,
    showCulture,
    showAbout,
    showContact,
    showCommunityRules,
    activeVillageModal,
    activeCultureModal,
  ]);
 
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
 
  const hakkimizdaIcerigi = (
  <div className="about-content">
    <h1>ÇEÇEN DASKÜP</h1>
    <p>Çeçen kültürünü merkezine alan, herkese açık topluluk platformu.</p>
    
    <h2>Biz kimiz?</h2>
    <p>
      ÇEÇEN DASKÜP, Çeçen halkının tarihini, kültürünü, geleneklerini ve
      toplumsal hafızasını merkezine alan, herkese açık kültürel bir topluluk
      platformudur.
    </p>
    <p>
      Platformumuz, Çeçen kültürünü yaşatmak, ortak geçmişimizi korumak ve
      gelecek nesillere aktarmak amacıyla oluşturulmuştur. Bununla birlikte
      aynı coğrafyayı paylaşan farklı halklardan, kültürlerden ve topluluklardan
      insanları ortak bir buluşma, tanışma ve dayanışma zemininde bir araya
      getirmeyi amaçlamaktadır.
    </p>
    <p>
      Bizi bir araya getiren yalnızca ortak bir geçmiş değil; aynı zamanda
      dilimiz, geleneklerimiz, aile bağlarımız, komşuluk kültürümüz ve gelecek
      nesillere bırakmak istediğimiz ortak mirastır.
    </p>
 
    <h2>Tarihimiz, köklerimiz ve ortak coğrafyamız</h2>
    <p>
      Kökenleri Kuzey Kafkasya'ya dayanan Çeçen halkı, tarih boyunca zorlu
      mücadelelerden ve büyük göçlerden geçmiştir. Özellikle 19. yüzyılda
      yaşanan savaşlar ve siyasi gelişmeler sonucunda çok sayıda Çeçen,
      yurdunu terk ederek Osmanlı topraklarına göç etmek zorunda kalmıştır.
    </p>
    <p>
      Anadolu'nun farklı bölgelerine yerleşen Çeçen aileler, yeni yaşam
      alanlarında zamanla köyler kurmuş; Türkler ve aynı coğrafyada yaşayan
      diğer halklarla komşuluk, hısımlık ve dayanışma bağları geliştirmiş,
      kültürel değerlerini kuşaktan kuşağa aktarmıştır.
    </p>
    <p>
      Bugün Türkiye'nin farklı şehirlerinde yaşayan Çeçen toplulukları ve
      onlarla aynı yaşam alanlarını, hatıraları ve kültürel değerleri paylaşan
      diğer topluluklar, bu ortak yaşam kültürünün bir parçasıdır.
    </p>
 
    <h2>Amacımız</h2>
    <p>
      ÇEÇEN DASKÜP olarak amacımız, geçmişimizle geleceğimiz arasında güçlü
      bir bağ kurarken kültürel paylaşımı, toplumsal dayanışmayı ve karşılıklı
      anlayışı geliştiren kapsayıcı bir buluşma alanı oluşturmaktır:
    </p>
    <ul>
      <li>Çeçen tarihini, kültürünü ve ortak coğrafyamızdaki komşuluk mirasını tanıtmak.</li>
      <li>Türkiye'deki Çeçen köylerini tanımak ve tanıtmak.</li>
      <li>Köylerimizin tarihlerini, fotoğraflarını ve hatıralarını gelecek nesillere aktarmak.</li>
      <li>Farklı şehirlerde yaşayan Çeçenler arasındaki iletişimi güçlendirmek.</li>
      <li>Diğer halklardan ve kültürlerden insanlarla tanışma, iletişim ve kültürel paylaşım ortamı oluşturmak.</li>
      <li>Kültürel değerlerimizi, geleneklerimizi ve dilimizi saygı çerçevesinde yaşatmak.</li>
      <li>Genç nesillerin hem kendi köklerini tanımasına hem de farklı kültürleri anlamasına katkı sağlamak.</li>
      <li>Toplumsal dayanışmayı, kardeşliği, karşılıklı saygıyı ve birlik ruhunu geliştirmek.</li>
    </ul>
 
    <h2>Geleceğe bakışımız</h2>
    <p>
      Geçmişimizi unutmadan, kimliğimizi koruyarak ve dostluklarımızı büyüterek
      geleceğe yürümek istiyoruz. Büyüklerimizin hatıralarını, köylerimizin
      hikâyelerini ve ortak kültürel mirasımızı yalnızca bugün için değil,
      bizden sonraki nesiller için de korumayı önemsiyoruz.
    </p>
    <p>
      ÇEÇEN DASKÜP olarak Çeçen kültürünü yaşatırken farklı kültürlerin de
      birbirini tanıdığı, insanların ortak değerler etrafında buluştuğu ve
      dostluk bağlarının güçlendiği bir topluluk oluşturmayı hedefliyoruz.
    </p>
    <p>
      Çünkü biliyoruz ki bir toplumu yaşatan yalnızca geçmişi değil;
      köklerinden aldığı değerleri saygı, dayanışma ve ortak gelecekle
      geleceğe taşıyabilmesidir.
    </p>
 
    <h3>ÇEÇEN DASKÜP</h3>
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
        {CULTURE_ITEMS.map((culture, index) => (
          <div
            className="koy-card"
            key={index}
            onClick={() => openCultureDetail(culture)}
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
      <h3>ÇEÇEN DASKÜP.</h3>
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
    setShowSocialMedia(true);
    setShowAuthModal(true);
  };
 
  const getUsername = () => {
    const name =
      profile?.username ||
      user?.user_metadata?.username ||
      "";
    return typeof name === "string" ? name.trim() : "";
  };
 
 const openUserProfile = async (profileId) => {
  if (!profileId) return;
 
  setShowSocialMedia(true);
 
  // Kendi profilini açıyorsa
  if (profileId === user?.id) {
    setViewedProfile(null);
    setViewedProfileFriendCount(null);
    setProfileUsernameFromUrl("");
 
    const ownProfilePath = `/sosyalmedia/${encodeURIComponent(getUsername())}`;
 
    if (getUsername() && window.location.pathname !== ownProfilePath) {
      window.history.pushState({}, "", ownProfilePath);
    }
 
    setActivePage("Profilim");
    return;
  }
 
  // Başka bir üyenin profilini açıyorsa
  setViewedProfileLoading(true);
  setViewedProfileFriendCount(null);
 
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
 
    if (data.username) {
      const profilePath = `/sosyalmedia/${encodeURIComponent(data.username)}`;
 
      if (window.location.pathname !== profilePath) {
        window.history.pushState({}, "", profilePath);
      }
 
      setProfileUsernameFromUrl(data.username);
    }
 
    const { data: friendCount, error: countError } = await supabase.rpc(
      "get_public_friend_count",
      { profile_uuid: profileId }
    );
 
    if (countError) {
      console.error("Profil arkadaş sayısı alınamadı:", countError);
      setViewedProfileFriendCount(null);
    } else {
      setViewedProfileFriendCount(Number(friendCount) || 0);
    }
 
    setActivePage("ÜyeProfili");
  } catch (error) {
    console.error("Profil açılamadı:", error);
    setMessage("Profil açılırken bir hata oluştu.");
  } finally {
    setViewedProfileLoading(false);
  }
};
 
  const handleGoToReportedMemberProfile = async (reportItem) => {
    if (!reportItem) return;
    setAdminFeedback("");
    try {
      const handle = extractReportedUsername(reportItem.target);
      if (handle) {
        const { data: memberProfile, error } = await supabase
          .from("profiles")
          .select("id, username")
          .ilike("username", handle)
          .maybeSingle();
        if (error) throw error;
        if (memberProfile?.id) {
          await openUserProfile(memberProfile.id);
          return;
        }
      }
 
      const postId = extractReportedPostId(reportItem.target);
      if (postId) {
        const localPost = posts.find((p) => String(p.id) === String(postId));
        if (localPost?.user_id) {
          await openUserProfile(localPost.user_id);
          return;
        }
        const { data: dbPost, error: postError } = await supabase
          .from("posts")
          .select("user_id")
          .eq("id", postId)
          .maybeSingle();
        if (postError) throw postError;
        if (dbPost?.user_id) {
          await openUserProfile(dbPost.user_id);
          return;
        }
      }
 
      setAdminFeedback(
        "Hedef alandan doğrudan bir üye profili eşleştirilemedi. @kullaniciadı veya gönderi bağlantısını kontrol edin."
      );
    } catch (err) {
      console.error("Şikâyet edilen üye profili açılamadı:", err);
      setAdminFeedback("Üye profili açılırken hata oluştu: " + err.message);
    }
  };
 
  const loadAdminReports = async () => {
    if (!user || !isAdmin) return;
    setAdminReportsLoading(true);
    setAdminReportsError("");
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("id, reporter_id, target, reason, description, status, created_at, updated_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
 
      const rows = data || [];
      const reporterIds = [...new Set(rows.map((r) => r.reporter_id).filter(Boolean))];
      let reporterMap = new Map();
 
      if (reporterIds.length > 0) {
        const { data: reporterProfiles, error: profErr } = await supabase
          .from("profiles")
          .select("id, username, first_name, last_name")
          .in("id", reporterIds);
        if (!profErr && reporterProfiles) {
          reporterMap = new Map(reporterProfiles.map((p) => [p.id, p]));
        }
      }
 
      const enriched = rows.map((row) => ({
        ...row,
        status: row.status || "received",
        reporter_profile: reporterMap.get(row.reporter_id) || null,
      }));
 
      setAdminReports(enriched);
      if (selectedAdminReport) {
        const updatedSel = enriched.find((item) => item.id === selectedAdminReport.id) || null;
        setSelectedAdminReport(updatedSel);
      }
    } catch (err) {
      console.error("Yönetici şikâyet listesi yüklenemedi:", err);
      setAdminReportsError(
        "Şikâyetler yüklenemedi. Supabase'de reports tablosu için yönetici SELECT RLS iznini kontrol edin: " +
          err.message
      );
    } finally {
      setAdminReportsLoading(false);
    }
  };
 
  const updateAdminReportStatus = async (reportId, nextStatus) => {
    if (!user || !isAdmin || !reportId || adminActionBusyId) return;
 
    const currentReport = adminReports.find((item) => item.id === reportId);
    if (currentReport && ["accepted", "rejected"].includes(currentReport.status)) {
      setAdminFeedback("Bu şikâyet sonuçlandırılmış. Verilen karar sonradan değiştirilemez.");
      return;
    }
    if (!["reviewing", "rejected"].includes(nextStatus)) {
      setAdminFeedback("Geçersiz şikâyet durumu.");
      return;
    }
 
    setAdminActionBusyId(reportId);
    setAdminFeedback("");
    try {
      const nowIso = new Date().toISOString();
      const { data, error } = await supabase
        .from("reports")
        .update({ status: nextStatus, updated_at: nowIso })
        .eq("id", reportId)
        .select("id, reporter_id, target, reason, description, status, created_at, updated_at")
        .single();
      if (error) throw error;
 
      setAdminReports((prev) =>
        prev.map((item) =>
          item.id === reportId
            ? {
                ...item,
                status: data?.status || nextStatus,
                updated_at: data?.updated_at || nowIso,
              }
            : item
        )
      );
 
      if (selectedAdminReport?.id === reportId) {
        setSelectedAdminReport((prev) =>
          prev
            ? {
                ...prev,
                status: data?.status || nextStatus,
                updated_at: data?.updated_at || nowIso,
              }
            : null
        );
      }
 
      setAdminFeedback(`Şikâyet durumu "${nextStatus}" olarak güncellendi.`);
    } catch (err) {
      console.error("Şikâyet durumu güncellenemedi:", err);
      setAdminFeedback(
        "Durum güncellenemedi. Supabase'de reports tablosu için UPDATE RLS iznini kontrol edin: " +
          err.message
      );
    } finally {
      setAdminActionBusyId(null);
    }
  };
 
  const openSanctionDialog = (reportItem) => {
    if (!reportItem || !isAdmin) return;
    if (["accepted", "rejected"].includes(reportItem.status)) {
      setAdminFeedback("Bu şikâyet sonuçlandırılmış. Aynı şikâyet üzerinde yeniden işlem yapılamaz.");
      return;
    }
    setSanctionModalReport(reportItem);
    setSanctionType("warning");
    setSanctionReason(reportItem.description || reportItem.reason || "");
    setAdminFeedback("");
  };
 
  const resolveReportedMember = async (reportItem) => {
    if (!reportItem?.target) throw new Error("Şikâyet hedefi boş.");
    const targetText = String(reportItem.target).trim();
 
    const postId = extractReportedPostId(targetText);
    if (postId) {
      const localPost = posts.find((post) => String(post.id) === String(postId));
      if (localPost?.user_id) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, username, account_status, restricted_until, ban_reason, warning_count")
          .eq("id", localPost.user_id)
          .maybeSingle();
        if (error) throw error;
        if (data) return data;
      }
      const { data: dbPost, error: postError } = await supabase
        .from("posts")
        .select("user_id")
        .eq("id", postId)
        .maybeSingle();
      if (postError) throw postError;
      if (dbPost?.user_id) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, username, account_status, restricted_until, ban_reason, warning_count")
          .eq("id", dbPost.user_id)
          .maybeSingle();
        if (error) throw error;
        if (data) return data;
      }
    }
 
    const uuidMatch = targetText.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
    if (uuidMatch) {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, account_status, restricted_until, ban_reason, warning_count")
        .eq("id", uuidMatch[0])
        .maybeSingle();
      if (error) throw error;
      if (data) return data;
    }
 
    let handle = extractReportedUsername(targetText);
    if (!handle && /^@?[a-zA-Z0-9_]{2,30}$/.test(targetText)) {
      handle = targetText.replace(/^@/, "");
    }
    if (handle) {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, account_status, restricted_until, ban_reason, warning_count")
        .ilike("username", handle)
        .maybeSingle();
      if (error) throw error;
      if (data) return data;
    }
 
    throw new Error("Şikâyet hedefinden üye otomatik olarak bulunamadı. Hedefin @kullanıcıadı veya #gonderi-ID biçiminde olduğundan emin olun.");
  };
 
  const applySanctionToReport = async () => {
    if (!user || !isAdmin || !sanctionModalReport || sanctionSubmitting) return;
    const reason = sanctionReason.trim();
    if (!reason) {
      setAdminFeedback("Ceza gerekçesini yazmalısınız.");
      return;
    }
 
    setSanctionSubmitting(true);
    setAdminFeedback("");
    let member = null;
    let previousProfileValues = null;
    let profileWasUpdated = false;
    try {
      member = await resolveReportedMember(sanctionModalReport);
      if (member.id === user.id) {
        throw new Error("Yönetici kendi hesabına bu panel üzerinden ceza veremez.");
      }
 
      const startsAt = new Date();
      let endsAt = null;
      let accountStatus = member.account_status || "active";
      let restrictedUntil = member.restricted_until || null;
      let warningCount = Number(member.warning_count) || 0;
      let sanctionTypeValue = sanctionType;
 
      const durationDays = {
        "1_day": 1,
        "7_days": 7,
        "30_days": 30,
        "1_year": 365,
      };
 
      if (sanctionType === "warning") {
        warningCount += 1;
      } else if (sanctionType === "permanent") {
        accountStatus = "banned";
      } else {
        const days = durationDays[sanctionType];
        if (!days) throw new Error("Geçersiz ceza türü seçildi.");
        endsAt = new Date(startsAt.getTime() + days * 24 * 60 * 60 * 1000);
        accountStatus = "restricted";
        restrictedUntil = endsAt.toISOString();
      }
 
      const profilePatch = {
        account_status: accountStatus,
        restricted_until: restrictedUntil,
        ban_reason: reason,
        warning_count: warningCount,
      };
      previousProfileValues = {
        account_status: member.account_status,
        restricted_until: member.restricted_until,
        ban_reason: member.ban_reason,
        warning_count: member.warning_count,
      };
 
      const { data: updatedProfile, error: profileError } = await supabase
        .from("profiles")
        .update(profilePatch)
        .eq("id", member.id)
        .select("id")
        .maybeSingle();
      if (profileError) throw profileError;
      if (!updatedProfile?.id) {
        throw new Error("Üye profili güncellenemedi. Yönetici kimliği veya profiles UPDATE RLS politikasını kontrol edin.");
      }
      profileWasUpdated = true;
 
      const { error: sanctionError } = await supabase
        .from("user_sanctions")
        .insert({
          user_id: member.id,
          admin_id: user.id,
          sanction_type: sanctionTypeValue,
          reason,
          starts_at: startsAt.toISOString(),
          ends_at: endsAt ? endsAt.toISOString() : null,
          report_id: sanctionModalReport.id,
        });
      if (sanctionError) {
        // Ceza kaydı oluşturulamazsa profil değişikliğini geri al.
        await supabase.from("profiles").update(previousProfileValues).eq("id", member.id);
        profileWasUpdated = false;
        throw sanctionError;
      }
 
      const sanctionLabels = {
        warning: "Uyarı",
        "1_day": "1 günlük kısıtlama",
        "7_days": "7 günlük kısıtlama",
        "30_days": "30 günlük kısıtlama",
        "1_year": "1 yıllık kısıtlama",
        permanent: "Kalıcı engelleme",
      };
      const sanctionLabel = sanctionLabels[sanctionTypeValue] || "Topluluk yaptırımı";
      const nowIso = new Date().toISOString();
      const { data: reportData, error: reportError } = await supabase
        .from("reports")
        .update({ status: "accepted", updated_at: nowIso })
        .eq("id", sanctionModalReport.id)
        .select("id, status, updated_at")
        .single();
 
      if (!reportError) {
        setAdminReports((prev) => prev.map((item) =>
          item.id === sanctionModalReport.id
            ? { ...item, status: reportData?.status || "accepted", updated_at: reportData?.updated_at || nowIso }
            : item
        ));
        if (selectedAdminReport?.id === sanctionModalReport.id) {
          setSelectedAdminReport((prev) => prev ? { ...prev, status: "accepted", updated_at: nowIso } : null);
        }
      }
 
      // Ceza bildirimi hem yaptırım uygulanan üyeye hem de şikâyeti
      // oluşturan üyeye gönderilir. Bildirim hatası, uygulanmış cezayı geri almaz.
      const notificationRows = [
        {
          user_id: member.id,
          title: "Hesabınıza topluluk yaptırımı uygulandı",
          message: `${sanctionLabel}. Gerekçe: ${reason}`,
          type: "sanction",
          is_read: false,
          related_report_id: sanctionModalReport.id,
        },
      ];
      const reporterId = sanctionModalReport.reporter_id;
      if (reporterId && reporterId !== member.id && reporterId !== user.id) {
        notificationRows.push({
          user_id: reporterId,
          title: "Şikâyetiniz sonuçlandırıldı",
          message: `Şikâyetiniz incelendi ve kabul edildi. İlgili üyeye ${sanctionLabel.toLocaleLowerCase("tr-TR")} uygulandı.`,
          type: "report_resolved",
          is_read: false,
          related_report_id: sanctionModalReport.id,
        });
      }
 
      let notificationErrorMessage = "";
      const { error: notificationError } = await supabase
        .from("notifications")
        .insert(notificationRows);
      if (notificationError) {
        console.error("Ceza/şikâyet bildirimleri oluşturulamadı:", notificationError);
        notificationErrorMessage = ` Bildirimler gönderilemedi: ${notificationError.message}. notifications INSERT RLS politikasını kontrol edin.`;
      }
 
      setSanctionModalReport(null);
      if (reportError) {
        setAdminFeedback(`Ceza @${member.username || "üye"} hesabına uygulandı; ancak şikâyet durumu güncellenemedi: ${reportError.message}.${notificationErrorMessage}`);
      } else {
        setAdminFeedback(`${sanctionLabel} @${member.username || "üye"} hesabına uygulandı ve şikâyet kabul edildi.${notificationErrorMessage}`);
      }
    } catch (err) {
      console.error("Ceza uygulanamadı:", err);
      if (profileWasUpdated && member && previousProfileValues) {
        await supabase.from("profiles").update(previousProfileValues).eq("id", member.id);
      }
      setAdminFeedback("Ceza uygulanamadı: " + (err?.message || "Bilinmeyen hata"));
    } finally {
      setSanctionSubmitting(false);
    }
  };
 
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
 
  const formatLastSeen = (lastSeenAt) => {
    if (!lastSeenAt) return "Henüz aktiflik bilgisi yok";
    const difference = Math.max(0, Date.now() - new Date(lastSeenAt).getTime());
    if (difference < 2 * 60 * 1000) return "Şu an aktif";
    const minutes = Math.floor(difference / 60000);
    if (minutes < 60) return `${minutes} dakika önce aktifti`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat önce aktifti`;
    const days = Math.floor(hours / 24);
    return `${days} gün önce aktifti`;
  };
 
  const isOnline = (lastSeenAt) => {
    if (!lastSeenAt) return false;
    return Date.now() - new Date(lastSeenAt).getTime() < 2 * 60 * 1000;
  };
 
  const renderPersonAvatar = (person, size = 46, darkBg = false) => {
    const label =
      `${person?.first_name || ""} ${person?.last_name || ""}`.trim() ||
      person?.username ||
      "Üye";
 
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "50%",
          overflow: "hidden",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: person?.avatar_url
            ? "#eef5f0"
            : darkBg
              ? "rgba(255, 255, 255, 0.14)"
              : "#eef5f0",
          border: darkBg
            ? "1.5px solid rgba(255, 255, 255, 0.28)"
            : "2px solid #173b2b",
          fontSize: `${Math.round(size * 0.48)}px`,
          boxShadow: darkBg ? "none" : "0 2px 6px rgba(23, 59, 43, 0.12)",
        }}
      >
        {person?.avatar_url ? (
          <img
            src={person.avatar_url}
            alt={`${label} profil fotoğrafı`}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          "🐺"
        )}
      </div>
    );
  };
 
  const requestBrowserNotificationPermission = async () => {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      setMessage(
        permission === "granted"
          ? "Tarayıcı bildirimleri etkinleştirildi! 🐺"
          : "Tarayıcı bildirim izni verilmedi."
      );
    } catch (error) {
      console.error("Bildirim izni hatası:", error);
    }
  };
 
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
 
  const deleteConversation = async (friendId) => {
    if (!user || !friendId) return;
    if (!window.confirm("Bu kişiyle olan mesaj kutunu silmek istiyor musun?")) {
      return;
    }
 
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
      setDockDeleteMode(false);
      await fetchUnreadCount();
      await fetchUnreadBySender();
      setMessage("Mesaj kutusu silindi.");
    } catch (error) {
      console.error("Mesaj kutusu silinemedi:", error);
      setMessage("Mesaj kutusu silinemedi: " + error.message);
    }
  };
 
  const deleteMessageForMe = async (msg) => {
    if (!user || !msg?.id) return;
    const patch =
      msg.sender_id === user.id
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
 
  async function dispatchDirectMessage(rawText) {
    if (!user || !selectedFriend || !rawText.trim()) return false;
    const plainContent = rawText.trim();
 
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
        return false;
      }
    }
 
    const { data, error } = await supabase
      .from("direct_messages")
      .insert(payloadToInsert)
      .select()
      .single();
 
    if (error) {
      setMessage("Mesaj gönderilemedi: " + error.message);
      return false;
    }
 
    setMessages((prev) => [...prev, { ...data, content: plainContent }]);
    return true;
  }
 
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!user || !selectedFriend || !messageText.trim() || sendingMessage) {
      return;
    }
    setSendingMessage(true);
    const ok = await dispatchDirectMessage(messageText);
    if (ok) {
      setMessageText("");
    }
    setSendingMessage(false);
  };
 
  const handleDockSendMessage = async (e) => {
    e.preventDefault();
    if (!user || !selectedFriend || !dockMessageText.trim() || dockSending) {
      return;
    }
    setDockSending(true);
    const ok = await dispatchDirectMessage(dockMessageText);
    if (ok) {
      setDockMessageText("");
    }
    setDockSending(false);
  };
 
  const loadUserNotifications = async () => {
    if (!user) return;
    setNotificationsLoading(true);
    setNotificationsError("");
    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, title, message, type, is_read, related_report_id, related_sanction_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      setUserNotifications(data || []);
    } catch (error) {
      console.error("Bildirimler yüklenemedi:", error);
      setNotificationsError("Bildirimler yüklenemedi: " + error.message);
    } finally {
      setNotificationsLoading(false);
    }
  };
 
  const markNotificationRead = async (notificationId) => {
    if (!user || !notificationId) return;
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", user.id);
    if (error) {
      console.error("Bildirim okundu yapılamadı:", error);
      setNotificationsError("Bildirim güncellenemedi: " + error.message);
      return;
    }
    setUserNotifications((prev) => prev.map((item) =>
      item.id === notificationId ? { ...item, is_read: true } : item
    ));
  };
 
  const openFriendList = async (person, isOwnProfile = false) => {
    const profileId = isOwnProfile ? user?.id : person?.id;
    if (!profileId) return;
    setFriendListModalUser({
      id: profileId,
      name: isOwnProfile
        ? `${profile?.first_name || user?.user_metadata?.first_name || ""} ${profile?.last_name || user?.user_metadata?.last_name || ""}`.trim() || "Profilim"
        : `${person?.first_name || ""} ${person?.last_name || ""}`.trim() || person?.username || "Üye",
    });
    setFriendListModalProfiles([]);
    setFriendListModalError("");
    setFriendListModalLoading(true);
    try {
      const { data, error } = await supabase.rpc("get_public_friends", { profile_uuid: profileId });
      if (error) throw error;
      setFriendListModalProfiles(data || []);
    } catch (error) {
      console.error("Arkadaş listesi yüklenemedi:", error);
      setFriendListModalError("Arkadaş listesi yüklenemedi: " + error.message);
    } finally {
      setFriendListModalLoading(false);
    }
  };
 
  useEffect(() => {
    if (!user) {
      setUserNotifications([]);
      return;
    }
    loadUserNotifications();
    const channel = supabase
      .channel(`user-notifications-${user.id}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        setUserNotifications((prev) => [payload.new, ...prev].slice(0, 100));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);
 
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
        item.requester_id === user.id ? item.receiver_id : item.requester_id
      );
    const incomingIds = records
      .filter(
        (item) => item.receiver_id === user.id && item.status === "pending"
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
      .select(
        "id, username, first_name, last_name, avatar_url, last_seen_at, public_key"
      )
      .in("id", allIds);
    if (profileError) {
      console.error("Üye profilleri yüklenemedi:", profileError);
      return;
    }
    const profileList = profiles || [];
    setFriendProfiles(profileList.filter((p) => friendIds.includes(p.id)));
    setIncomingProfiles(profileList.filter((p) => incomingIds.includes(p.id)));
  };
 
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
            .select("id, username, first_name, last_name, avatar_url")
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
            setIncomingProfiles((prev) =>
              prev.some((item) => item.id === sender.id)
                ? prev
                : [...prev, sender]
            );
          }
          setFriendships((prev) =>
            prev.some((item) => item.id === request.id)
              ? prev
              : [...prev, request]
          );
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
 
  const removeFriend = async (friendId) => {
    if (!user) return;
    if (!window.confirm("Bu kişiyi arkadaşlarından silmek istediğine emin misin?")) {
      return;
    }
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
      setMessage("Arkadaş silinemedi. Yetki veya RLS ayarlarını kontrol edin.");
      return;
    }
    setMessage("Arkadaş listenden kaldırıldı. 🐺");
    await loadFriendships();
    if (viewedProfile?.id === friendId) {
      const { data: updatedCount, error: countError } = await supabase.rpc(
        "get_public_friend_count",
        { profile_uuid: friendId }
      );
      if (countError) {
        console.error("Profil arkadaş sayısı güncellenemedi:", countError);
        setViewedProfileFriendCount(null);
      } else {
        setViewedProfileFriendCount(Number(updatedCount) || 0);
      }
    }
  };
 
  useEffect(() => {
    if (user) {
      loadFriendships();
    } else {
      setFriendships([]);
      setFriendProfiles([]);
      setIncomingProfiles([]);
    }
  }, [user]);
 
  const searchMembers = async () => {
    const search = memberSearch.trim();
    if (!search || !user) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("id, username, first_name, last_name, avatar_url")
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
 
  const sendFriendRequest = async (receiverId) => {
    if (!user || friendActionLoading) return;
    setFriendActionLoading(true);
    setMessage("");
    try {
      const existing = friendships.find(
        (item) =>
          (item.requester_id === user.id && item.receiver_id === receiverId) ||
          (item.requester_id === receiverId && item.receiver_id === user.id)
      );
      if (existing) {
        setMessage(
          existing.status === "accepted"
            ? "Bu kişi zaten arkadaşınız."
            : "Bu kişiyle zaten bekleyen bir arkadaşlık isteğiniz var."
        );
        return;
      }
      const { error } = await supabase.from("friendships").insert({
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
 
  useEffect(() => {
    if (!user) return;
    let updating = false;
    const updateLastSeen = async () => {
      if (updating) return;
      updating = true;
      const { error } = await supabase
        .from("profiles")
        .update({ last_seen_at: new Date().toISOString() })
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
      if (document.visibilityState === "visible") updateLastSeen();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user]);
 
  useEffect(() => {
    if (!user?.id) return;
    try {
      const savedVisibility = window.localStorage.getItem(`daskup_post_visibility_${user.id}`);
      const nextVisibility = savedVisibility === "friends" ? "friends" : "public";
      setDefaultPostVisibility(nextVisibility);
      setPostVisibility(nextVisibility);
    } catch (error) {
      console.warn("Paylaşım tercihi okunamadı:", error);
    }
  }, [user?.id]);
 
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
 
  useEffect(() => {
    if (user && isAdmin && activePage === "Yönetici Paneli") {
      loadAdminReports();
    }
  }, [user, isAdmin, activePage]);
 
  useEffect(() => {
    let active = true;
    async function loadPosts() {
      setPostsLoading(true);
      try {
        let postQuery = supabase
          .from("posts")
          .select("id,user_id,author,content,image_url,visibility,created_at")
          .order("created_at", { ascending: false });
        if (!user) {
          postQuery = postQuery.or("visibility.eq.public,visibility.is.null");
        }
        const { data: postData, error } = await postQuery;
        if (error) throw error;
        if (!active) return;
        const postIds = (postData || []).map((p) => p.id);
        if (postIds.length === 0) {
          setPosts([]);
          return;
        }
        let likes = [];
        let comments = [];
        if (user) {
          const [likesResult, commentsResult] = await Promise.all([
            supabase.from("likes").select("post_id,user_id").in("post_id", postIds),
            supabase
              .from("comments")
              .select("*")
              .in("post_id", postIds)
              .order("created_at", { ascending: true }),
          ]);
          if (likesResult.error) throw likesResult.error;
          if (commentsResult.error) throw commentsResult.error;
          likes = likesResult.data || [];
          comments = commentsResult.data || [];
        }
        const authorIds = [
          ...new Set([
            ...(postData || []).map((p) => p.user_id),
            ...comments.map((c) => c.user_id),
          ]),
        ].filter(Boolean);
        let profileMap = new Map();
        // Profil bilgileri yalnızca ek bilgi niteliğindedir. Anonim ziyaretçinin
        // profiles tablosunu okuyamaması herkese açık gönderilerin yüklenmesini engellemez.
        if (user && authorIds.length > 0) {
          const { data: authorProfiles, error: profileError } = await supabase
            .from("profiles")
            .select("id,username,avatar_url")
            .in("id", authorIds);
          if (profileError) {
            console.warn("Yazar profilleri alınamadı; gönderiler author alanıyla gösterilecek:", profileError);
          } else {
            profileMap = new Map((authorProfiles || []).map((p) => [p.id, p]));
          }
        }
        if (!active) return;
        const displayAuthor = (userId, oldAuthor) => {
          const authorProfile = profileMap.get(userId);
          const name =
            authorProfile?.username || (user?.id && userId === user.id ? getUsername() : "");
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
          const postLikes = likes.filter((like) => like.post_id === post.id);
          const postComments = comments
            .filter((comment) => comment.post_id === post.id)
            .map((comment) => ({
              ...comment,
              author: displayAuthor(comment.user_id, comment.author),
              avatar_url: profileMap.get(comment.user_id)?.avatar_url || null,
            }));
          return {
            id: post.id,
            text: post.content,
            image_url: post.image_url || null,
            visibility: post.visibility || "public",
            user_id: post.user_id,
            author: displayAuthor(post.user_id, post.author),
            avatar_url: profileMap.get(post.user_id)?.avatar_url || null,
            date: new Date(post.created_at).toLocaleString("tr-TR"),
            likes: postLikes.length,
            liked: !!user && postLikes.some((like) => like.user_id === user.id),
            comments: postComments,
          };
        });
        setPosts(formattedPosts);
      } catch (error) {
        console.error("Gönderiler yüklenemedi:", error);
        setMessage("Gönderiler yüklenemedi: " + error.message);
      } finally {
        if (active) setPostsLoading(false);
      }
    }
    loadPosts();
    return () => {
      active = false;
    };
  }, [user]);
 
  useEffect(() => {
    if (!user || posts.length === 0) return;
    const match = window.location.hash.match(/^#gonderi-(.+)$/);
    if (!match) return;
    let postId;
    try {
      postId = decodeURIComponent(match[1]);
    } catch {
      postId = match[1];
    }
    if (!posts.some((post) => String(post.id) === postId)) return;
    const scrollToPost = () => {
      document.getElementById(`gonderi-${postId}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    };
    const frame = window.requestAnimationFrame(scrollToPost);
    return () => window.cancelAnimationFrame(frame);
  }, [user, posts]);
 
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
            emailRedirectTo: `${SITE_ORIGIN}/`,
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
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      setMessage(
        error
          ? error.message
          : "Şifre yenileme bağlantısı e-posta adresinize gönderildi."
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };
 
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
      setMessage(
        "Şifreniz başarıyla güncellendi. Yeni şifrenizle giriş yapabilirsiniz."
      );
    } catch (error) {
      setMessage(error.message || "Şifre güncellenemedi.");
    } finally {
      setLoading(false);
    }
  };
 
  async function handleLogout() {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMessage(error.message);
    } else {
      setPosts([]);
      setProfile(null);
      setAdminReports([]);
      setSelectedAdminReport(null);
      setFriendships([]);
      setFriendProfiles([]);
      setIncomingProfiles([]);
      setSelectedFriend(null);
      setMessages([]);
      setUnreadCount(0);
      setUnreadBySender({});
      setMessageText("");
      setDockMessageText("");
      setDockOpen(false);
      setDockDeleteMode(false);
      setIncomingNotice("");
      setFriendRequestNotice("");
      setSearchResults([]);
      setActivePage("Akış");
      setMessage("");
      // Oturum kapatıldığında kullanıcıyı ilk karşılama sayfasına döndür.
      navigateToPath("/");
    }
    setLoading(false);
  }
 
  const clearSelectedPostImage = () => {
    if (postImagePreview) {
      URL.revokeObjectURL(postImagePreview);
    }
    setPostImageFile(null);
    setPostImagePreview("");
    if (postImageInputRef.current) {
      postImageInputRef.current.value = "";
    }
  };
 
  const handlePostImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
 
    if (!file.type.startsWith("image/")) {
      setMessage("Lütfen geçerli bir fotoğraf dosyası seçin.");
      e.target.value = "";
      return;
    }
 
    const maxBytes = 6 * 1024 * 1024;
    if (file.size > maxBytes) {
      setMessage("Fotoğraf boyutu en fazla 6 MB olabilir.");
      e.target.value = "";
      return;
    }
 
    if (postImagePreview) {
      URL.revokeObjectURL(postImagePreview);
    }
 
    setMessage("");
    setPostImageFile(file);
    setPostImagePreview(URL.createObjectURL(file));
  };
 
  async function createPost(e) {
    e.preventDefault();
    if (
      (!postText.trim() && !postImageFile) ||
      !user ||
      loading ||
      postImageUploading
    ) {
      return;
    }
 
    setLoading(true);
    setPostImageUploading(!!postImageFile);
    setMessage("");
 
    let uploadedImageUrl = null;
    let uploadedFilePath = null;
 
    try {
      if (postImageFile) {
        const rawExt =
          postImageFile.name.split(".").pop()?.toLowerCase() || "jpg";
        const safeExt = rawExt.replace(/[^a-z0-9]/g, "") || "jpg";
        uploadedFilePath = `${user.id}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${safeExt}`;
 
        const { error: uploadError } = await supabase.storage
          .from("post-images")
          .upload(uploadedFilePath, postImageFile, {
            contentType: postImageFile.type,
            upsert: false,
          });
 
        if (uploadError) throw uploadError;
 
        const { data: publicUrlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(uploadedFilePath);
 
        uploadedImageUrl = publicUrlData.publicUrl;
      }
 
      const { data, error } = await supabase
        .from("posts")
        .insert({
          user_id: user.id,
          author: getAuthor(),
          content: postText.trim(),
          visibility: postVisibility,
          image_url: uploadedImageUrl,
        })
        .select()
        .single();
 
      if (error) {
        if (uploadedFilePath) {
          await supabase.storage
            .from("post-images")
            .remove([uploadedFilePath]);
        }
        throw error;
      }
 
      const newPost = {
        id: data.id,
        user_id: data.user_id,
        text: data.content,
        image_url: data.image_url || uploadedImageUrl,
        visibility: data.visibility || postVisibility,
        author: getAuthor(),
        avatar_url: profile?.avatar_url || null,
        date: new Date(data.created_at).toLocaleString("tr-TR"),
        likes: 0,
        liked: false,
        comments: [],
      };
 
      setPosts((prev) => [newPost, ...prev]);
      setPostText("");
      setPostVisibility(defaultPostVisibility);
      clearSelectedPostImage();
      setMessage("Paylaşımın başarıyla yayınlandı!");
    } catch (error) {
      setMessage("Paylaşım yapılamadı: " + error.message);
    } finally {
      setPostImageUploading(false);
      setLoading(false);
    }
  }
 
  async function savePostEdit(postId) {
    if (!user || !editingText.trim() || savingEdit) return;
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
        prev.map((p) =>
          p.id === postId
            ? { ...p, text: data?.content ?? editingText.trim() }
            : p
        )
      );
      setEditingPost(null);
      setEditingText("");
      setMessage("Gönderi güncellendi.");
    } catch (error) {
      setMessage("Gönderi güncellenemedi: " + error.message);
    } finally {
      setSavingEdit(false);
    }
  }
 
  async function deletePost(postId) {
    if (!user) return;
    setMessage("");
 
    const targetPost = posts.find((p) => p.id === postId);
 
    const { error } = await supabase
      .from("posts")
      .delete()
      .eq("id", postId)
      .eq("user_id", user.id);
 
    if (error) {
      setMessage("Gönderi silinemedi: " + error.message);
      return;
    }
 
    if (targetPost?.image_url) {
      try {
        const marker = "/object/public/post-images/";
        const idx = targetPost.image_url.indexOf(marker);
        if (idx !== -1) {
          const storagePath = decodeURIComponent(
            targetPost.image_url.slice(idx + marker.length).split("?")[0]
          );
          if (storagePath) {
            await supabase.storage
              .from("post-images")
              .remove([storagePath]);
          }
        }
      } catch (storageErr) {
        console.error("Görsel silinemedi:", storageErr);
      }
    }
 
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setMessage("Gönderi silindi.");
  }
 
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
                comments: post.comments.filter((c) => c.id !== commentId),
              }
            : post
        )
      );
      setMessage("Yorum silindi.");
    } catch (error) {
      setMessage("Yorum silinemedi: " + error.message);
    }
  }
 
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
          .insert({ post_id: postId, user_id: user.id });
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
                comments: [...post.comments, { ...data, author: getAuthor() }],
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
 
  function renderFriendRequestActions(personId) {
    return (
      <div style={FRIEND_ACTION_ROW_STYLE}>
        <button
          type="button"
          style={ACCEPT_BTN_STYLE}
          onClick={() => respondFriendRequest(personId, "accepted")}
        >
          ✅ Kabul Et
        </button>
        <button
          type="button"
          style={REJECT_BTN_STYLE}
          onClick={() => respondFriendRequest(personId, "rejected")}
        >
          ❌ Reddet
        </button>
      </div>
    );
  }
 
  function renderPost(post) {
    const isOwner = !!user && post.user_id === user.id;
    return (
      <article className="post-card" id={`gonderi-${post.id}`} key={post.id}>
        <div className="post-author">
          <button
            type="button"
            className={`post-avatar profile-link ${
              post.avatar_url ? "has-photo" : "is-emoji"
            }`}
            onClick={() => user ? openUserProfile(post.user_id) : (setMode("login"), setMessage("Üye profillerini ayrıntılı görüntülemek için giriş yapın."), setShowAuthModal(true))}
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
              onClick={() => user ? openUserProfile(post.user_id) : (setMode("login"), setMessage("Üye profillerini ayrıntılı görüntülemek için giriş yapın."), setShowAuthModal(true))}
            >
              <strong>{post.author}</strong>
            </button>
            <small>{post.date}</small>
          </div>
          <div style={{ marginLeft: "auto", position: "relative" }}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === post.id ? null : post.id)}
              aria-label="Gönderi seçenekleri"
              aria-expanded={openMenu === post.id}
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
                  minWidth: "175px",
                  padding: "5px",
                }}
              >
                <button
                  type="button"
                  style={MENU_BUTTON_STYLE}
                  onClick={() => copyPostLink(post.id)}
                >
                  🔗 Bağlantıyı Kopyala
                </button>
                {!isOwner && (
                  <button
                    type="button"
                    style={{ ...MENU_BUTTON_STYLE, color: "#c62828" }}
                    onClick={() => user ? openPostReport(post) : (setMode("login"), setMessage("Gönderiyi şikâyet etmek için giriş yapın."), setShowAuthModal(true))}
                  >
                    🚩 Şikâyet Et
                  </button>
                )}
                {isOwner && (
                  <>
                    <button
                      type="button"
                      style={MENU_BUTTON_STYLE}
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
                      style={{ ...MENU_BUTTON_STYLE, color: "#c62828" }}
                      onClick={() => {
                        setOpenMenu(null);
                        deletePost(post.id);
                      }}
                    >
                      🗑️ Sil
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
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
       {post.image_url && (
  <div
    style={{
      marginTop: "10px",
      marginBottom: "8px",
      borderRadius: "12px",
      overflow: "hidden",
      border: "1px solid #e2e8e4",
      background: "#ffffff",
    }}
  >
    <img
      src={post.image_url}
      alt={`${post.author} paylaşım görseli`}
      loading="lazy"
      style={{
        display: "block",
        width: "100%",
        maxHeight: "480px",
        objectFit: "contain",
        margin: "0 auto",
      }}
    />
  </div>
)}
        <div
          className="post-actions"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => user ? likePost(post.id) : (setMode("login"), setMessage("Gönderileri beğenmek için giriş yapın veya üye olun."), setShowAuthModal(true))}
              disabled={!!busyLikes[post.id]}
            >
              {post.liked ? "❤️ Beğenildi" : "🤍 Beğen"} ({post.likes})
            </button>
            <button
              type="button"
              onClick={() => user
                ? setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                : (setMode("login"), setMessage("Yorumları görüntülemek ve yazmak için giriş yapın."), setShowAuthModal(true))
              }
            >
              💬 Yorum ({post.comments.length})
            </button>
          </div>
 
          <span
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "4px 11px",
              borderRadius: "999px",
              fontSize: "0.78rem",
              fontWeight: 600,
              background: post.visibility === "friends" ? "#eef6f1" : "#f5f7f6",
              color: post.visibility === "friends" ? "#173b2b" : "#54655c",
              border:
                post.visibility === "friends"
                  ? "1px solid #cce0d4"
                  : "1px solid #dfe6e2",
            }}
          >
            {post.visibility === "friends"
              ? "👥 Sadece Arkadaşlarım"
              : "🌍 Herkese Açık"}
          </span>
        </div>
 
        {openComments[post.id] && (
          <div style={{ marginTop: "10px" }}>
            {post.comments.map((c) => (
              <div
                key={c.id}
                className="comment-item"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <div>
                  <strong>{c.author}</strong>: {c.content}
                </div>
                {user && c.user_id === user.id && (
                  <button
                    type="button"
                    onClick={() => deleteComment(post.id, c.id)}
                  >
                    🗑️
                  </button>
                )}
              </div>
            ))}
            {user && <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
              <input
                type="text"
                placeholder="Yorum yaz..."
                value={commentTexts[post.id] || ""}
                onChange={(e) =>
                  setCommentTexts((prev) => ({
                    ...prev,
                    [post.id]: e.target.value,
                  }))
                }
                style={{ flex: 1 }}
              />
              <button
                type="button"
                disabled={busyComments[post.id]}
                onClick={() => addComment(post.id)}
              >
                Gönder
              </button>
            </div>}
          </div>
        )}
      </article>
    );
  }
 
  const isFriendOrSelf = (post) =>
    post.user_id === user?.id ||
    friendProfiles.some((friend) => friend.id === post.user_id);
 
  const visiblePosts = posts.filter((post) => {
    if (!user) return post.visibility !== "friends";
    const isFriendsOnly = post.visibility === "friends";
    if (feedTab === "community") {
      return !isFriendsOnly || isFriendOrSelf(post);
    }
    return isFriendOrSelf(post);
  });
 
  const filteredAdminReports = useMemo(() => {
    return adminReports.filter((item) => {
      if (adminStatusFilter === "resolved") {
        return ["accepted", "rejected"].includes(item.status);
      }
      return ["received", "reviewing"].includes(item.status);
    });
  }, [adminReports, adminStatusFilter]);
 
  const adminReportPageCount = Math.max(
    1,
    Math.ceil(filteredAdminReports.length / ADMIN_REPORTS_PER_PAGE)
  );
  const paginatedAdminReports = useMemo(() => {
    const start = adminReportPage * ADMIN_REPORTS_PER_PAGE;
    return filteredAdminReports.slice(start, start + ADMIN_REPORTS_PER_PAGE);
  }, [filteredAdminReports, adminReportPage]);
 
  useEffect(() => {
    if (adminReportPage >= adminReportPageCount) {
      setAdminReportPage(Math.max(0, adminReportPageCount - 1));
    }
  }, [adminReportPage, adminReportPageCount]);
 
  const reportHistoryForCurrentContext = useMemo(() => {
    const queryText = (
      targetHistorySearch.trim() ||
      selectedAdminReport?.target ||
      ""
    )
      .trim()
      .toLowerCase();
    if (!queryText) return adminReports;
    const cleanHandle = extractReportedUsername(queryText);
    return adminReports.filter((item) => {
      const targetLower = String(item.target || "").toLowerCase();
      const descLower = String(item.description || "").toLowerCase();
      return (
        targetLower.includes(queryText) ||
        descLower.includes(queryText) ||
        (cleanHandle && targetLower.includes(cleanHandle))
      );
    });
  }, [adminReports, targetHistorySearch, selectedAdminReport]);
 
  const renderBottomChatDock = () => (
    <div
      style={{
        position: "fixed",
        right: "20px",
        bottom: 0,
        width: dockOpen ? "380px" : "250px",
        maxWidth: "calc(100vw - 24px)",
        zIndex: 9500,
        fontFamily: "inherit",
      }}
    >
      {dockOpen && (
        <div
          style={{
            background: "#f8fbf9",
            border: "1px solid #c6d8cd",
            borderBottom: "none",
            borderTopLeftRadius: "14px",
            borderTopRightRadius: "14px",
            boxShadow: "0 -6px 24px rgba(15, 28, 21, 0.16)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: "430px",
          }}
        >
          <div
            style={{
              background: "#173b2b",
              color: "#ffffff",
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              borderBottom: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
              {selectedFriend && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFriend(null);
                    setMessages([]);
                    setDockDeleteMode(false);
                  }}
                  title="Kişilere dön"
                  style={{
                    background: "rgba(255,255,255,0.14)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "3px 7px",
                    cursor: "pointer",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                  }}
                >
                  ←
                </button>
              )}
              {selectedFriend && renderPersonAvatar(selectedFriend, 34, true)}
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {selectedFriend
                    ? `${selectedFriend.first_name || ""} ${selectedFriend.last_name || ""}`.trim() ||
                      `@${selectedFriend.username}`
                    : "🐺 Mesajlar"}
                </div>
                {selectedFriend && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      fontSize: "0.7rem",
                      color: isOnline(selectedFriend.last_seen_at)
                        ? "#86efac"
                        : "rgba(255,255,255,0.78)",
                      marginTop: "1px",
                    }}
                  >
                    <span
                      style={{
                        width: "7px",
                        height: "7px",
                        borderRadius: "50%",
                        background: isOnline(selectedFriend.last_seen_at)
                          ? "#22c55e"
                          : "#9ca3af",
                        display: "inline-block",
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {formatLastSeen(selectedFriend.last_seen_at)}
                    </span>
                  </div>
                )}
              </div>
            </div>
 
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              {selectedFriend && (
                <>
                  <button
                    type="button"
                    onClick={() => setDockDeleteMode((prev) => !prev)}
                    title="Mesaj silme seçenekleri"
                    style={{
                      background: dockDeleteMode
                        ? "#c62828"
                        : "rgba(255,255,255,0.14)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "3px 7px",
                      cursor: "pointer",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    {dockDeleteMode ? "✕" : "✂️ Sil"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteConversation(selectedFriend.id)}
                    title="Bu sohbet kutusunu sil"
                    style={{
                      background: "rgba(255,255,255,0.14)",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "3px 7px",
                      cursor: "pointer",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    🗑️
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setDockOpen(false)}
                aria-label="Sohbet panelini küçült"
                style={{
                  background: "transparent",
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  padding: "2px 6px",
                  lineHeight: 1,
                }}
              >
                —
              </button>
            </div>
          </div>
 
          {!selectedFriend ? (
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              {friendProfiles.length === 0 ? (
                <p
                  style={{
                    color: "#54655c",
                    fontSize: "0.85rem",
                    textAlign: "center",
                    marginTop: "24px",
                  }}
                >
                  Henüz arkadaşın bulunmuyor.
                </p>
              ) : (
                friendProfiles.map((friend) => {
                  const badge = unreadBySender[friend.id] || 0;
                  const online = isOnline(friend.last_seen_at);
                  return (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => {
                        setSelectedFriend(friend);
                        setMessages([]);
                        setDockDeleteMode(false);
                        setIncomingNotice("");
                        loadMessages(friend.id);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                        width: "100%",
                        padding: "9px 11px",
                        background: "#ffffff",
                        border: "1px solid #dce6e0",
                        borderRadius: "10px",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          minWidth: 0,
                          flex: 1,
                        }}
                      >
                        {renderPersonAvatar(friend, 42)}
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 600,
                              fontSize: "0.86rem",
                              color: "#173b2b",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {friend.first_name} {friend.last_name}
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#68746c" }}>
                            @{friend.username}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              marginTop: "3px",
                              fontSize: "0.7rem",
                              color: online ? "#16a34a" : "#7b8780",
                            }}
                          >
                            <span
                              style={{
                                width: "7px",
                                height: "7px",
                                borderRadius: "50%",
                                background: online ? "#22c55e" : "#9ca3af",
                                display: "inline-block",
                                flexShrink: 0,
                              }}
                            />
                            <span>{formatLastSeen(friend.last_seen_at)}</span>
                          </div>
                        </div>
                      </div>
                      {badge > 0 && (
                        <span
                          style={{
                            background: "#c62828",
                            color: "#fff",
                            borderRadius: "999px",
                            padding: "2px 7px",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                          }}
                        >
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            <>
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "10px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  background: "#f4f8f5",
                }}
              >
                {messagesLoading ? (
                  <p style={{ fontSize: "0.82rem", color: "#68746c" }}>
                    Mesajlar yükleniyor...
                  </p>
                ) : messages.length === 0 ? (
                  <p
                    style={{
                      fontSize: "0.82rem",
                      color: "#68746c",
                      textAlign: "center",
                      marginTop: "20px",
                    }}
                  >
                    Henüz mesaj yok.
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender_id === user.id;
                    return (
                      <div
                        key={msg.id}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: isMine ? "flex-end" : "flex-start",
                          gap: "3px",
                        }}
                      >
                        <div
                          style={{
                            maxWidth: "84%",
                            padding: "8px 11px",
                            borderRadius: "12px",
                            background: isMine ? "#173b2b" : "#ffffff",
                            color: isMine ? "#ffffff" : "#1c2b22",
                            border: isMine ? "none" : "1px solid #dce5de",
                            fontSize: "0.84rem",
                            lineHeight: 1.4,
                            wordBreak: "break-word",
                          }}
                        >
                          <div>{msg.content}</div>
                          <div
                            style={{
                              fontSize: "0.68rem",
                              opacity: 0.75,
                              marginTop: "3px",
                              textAlign: "right",
                            }}
                          >
                            {new Date(msg.created_at).toLocaleTimeString(
                              "tr-TR",
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                            {isMine && msg.read_at ? " ✓✓" : ""}
                          </div>
                        </div>
 
                        {dockDeleteMode && (
                          <div style={{ display: "flex", gap: "5px" }}>
                            <button
                              type="button"
                              onClick={() => deleteMessageForMe(msg)}
                              style={{
                                fontSize: "0.7rem",
                                padding: "2px 7px",
                                borderRadius: "6px",
                                border: "1px solid #cfd8d2",
                                background: "#fff",
                                color: "#334139",
                                cursor: "pointer",
                              }}
                            >
                              Kendinden sil
                            </button>
                            {isMine && (
                              <button
                                type="button"
                                onClick={() => deleteMessageForEveryone(msg)}
                                style={{
                                  fontSize: "0.7rem",
                                  padding: "2px 7px",
                                  borderRadius: "6px",
                                  border: "1px solid #f0c2c2",
                                  background: "#fff5f5",
                                  color: "#b42318",
                                  cursor: "pointer",
                                }}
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
                onSubmit={handleDockSendMessage}
                style={{
                  display: "flex",
                  gap: "6px",
                  padding: "8px",
                  background: "#ffffff",
                  borderTop: "1px solid #dce5de",
                }}
              >
                <input
                  type="text"
                  value={dockMessageText}
                  onChange={(e) => setDockMessageText(e.target.value)}
                  placeholder="Mesaj yaz..."
                  style={{
                    flex: 1,
                    padding: "7px 10px",
                    borderRadius: "8px",
                    border: "1px solid #c9d7ce",
                    fontSize: "0.84rem",
                    outline: "none",
                  }}
                />
                <button
                  type="submit"
                  disabled={dockSending || !dockMessageText.trim()}
                  style={{
                    background: "#173b2b",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "7px 12px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {dockSending ? "..." : "Gönder"}
                </button>
              </form>
            </>
          )}
        </div>
      )}
 
      <button
        type="button"
        onClick={() => {
          setDockOpen((prev) => !prev);
          setIncomingNotice("");
        }}
        style={{
          width: "100%",
          background: "#173b2b",
          color: "#ffffff",
          border: "1px solid #23543e",
          borderBottom: "none",
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          cursor: "pointer",
          boxShadow: "0 -3px 12px rgba(15, 28, 21, 0.14)",
          fontWeight: 700,
          fontSize: "0.88rem",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span>💬</span>
          <span>Mesajlar</span>
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          {unreadCount > 0 && (
            <span
              style={{
                background: "#c62828",
                color: "#fff",
                borderRadius: "999px",
                padding: "1px 7px",
                fontSize: "0.74rem",
                fontWeight: 700,
              }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
          <span style={{ fontSize: "0.78rem", opacity: 0.85 }}>
            {dockOpen ? "▾" : "▴"}
          </span>
        </span>
      </button>
    </div>
  );
 
  const saveSettingsPassword = async (e) => {
    e.preventDefault();
    if (!user?.email) {
      setMessage("Hesap e-posta adresi bulunamadı. Lütfen yeniden giriş yapın.");
      return;
    }
    if (!settingsCurrentPassword) {
      setMessage("Şifre değiştirmek için mevcut şifreni girmelisin.");
      return;
    }
    if (settingsNewPassword.length < 6) {
      setMessage("Yeni şifre en az 6 karakter olmalıdır.");
      return;
    }
    if (settingsNewPassword !== settingsConfirmPassword) {
      setMessage("Yeni şifreler birbiriyle eşleşmiyor.");
      return;
    }
    if (settingsCurrentPassword === settingsNewPassword) {
      setMessage("Yeni şifren mevcut şifrenle aynı olamaz.");
      return;
    }
    setSettingsSaving(true);
    setMessage("");
    try {
      const { data: authData, error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: settingsCurrentPassword,
      });
      if (verifyError) {
        setMessage("Mevcut şifren hatalı. Şifren değiştirilmedi. Şifreni hatırlamıyorsan ‘Şifremi Unuttum’ seçeneğini kullan.");
        return;
      }
      if (authData?.user?.id !== user.id) {
        setMessage("Hesap doğrulaması başarısız oldu. Güvenlik nedeniyle şifre değiştirilmedi.");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: settingsNewPassword });
      if (error) throw error;
      setSettingsCurrentPassword("");
      setSettingsNewPassword("");
      setSettingsConfirmPassword("");
      setMessage("Mevcut şifren doğrulandı. Yeni şifren başarıyla güncellendi.");
    } catch (error) {
      setMessage("Şifre güncellenemedi: " + error.message);
    } finally {
      setSettingsSaving(false);
    }
  };
 
  const handleSettingsPasswordReset = async () => {
    if (!user?.email) {
      setMessage("Hesap e-posta adresi bulunamadı. Lütfen destek alın.");
      return;
    }
    setSettingsSaving(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setMessage(`Şifre sıfırlama bağlantısı ${user.email} adresine gönderildi. E-postandaki bağlantıyı açarak yeni şifre belirleyebilirsin.`);
    } catch (error) {
      setMessage("Şifre sıfırlama bağlantısı gönderilemedi: " + error.message);
    } finally {
      setSettingsSaving(false);
    }
  };
 
  const saveDefaultPostVisibility = (visibility) => {
    setDefaultPostVisibility(visibility);
    setPostVisibility(visibility);
    try {
      if (user?.id) window.localStorage.setItem(`daskup_post_visibility_${user.id}`, visibility);
      setMessage("Varsayılan paylaşım görünürlüğün kaydedildi.");
    } catch (error) {
      setMessage("Tercih kaydedilemedi: " + error.message);
    }
  };
 
  const getPostLink = (postId) => `${SITE_ORIGIN}/#gonderi-${encodeURIComponent(postId)}`;
 
  const copyPostLink = async (postId) => {
    const link = getPostLink(postId);
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Gönderi bağlantısı kopyalandı.");
    } catch (error) {
      window.prompt("Gönderi bağlantısını kopyalayın:", link);
    }
    setOpenMenu(null);
  };
 
  const openPostReport = (post) => {
    setReportTarget(getPostLink(post.id));
    setReportReason("Terör / Şiddet");
    setReportDescription("");
    setReportFeedback("");
    setSettingsTab("Şikâyet Et");
    setSettingsDrawerOpen(true);
    setOpenMenu(null);
  };
 
  const getReportStatusLabel = (status) =>
    ({
      received: "Yeni şikâyet",
      reviewing: "İnceleniyor",
      accepted: "Kabul edildi",
      rejected: "Reddedildi",
    }[status] || status || "Yeni şikâyet");
 
  const getReportStatusBadgeStyle = (status) => {
    if (status === "accepted") {
      return { background: "#e6f4ea", color: "#137333", border: "1px solid #b7e1cd" };
    }
    if (status === "rejected") {
      return { background: "#fcebea", color: "#b42318", border: "1px solid #f5c2c0" };
    }
    if (status === "reviewing") {
      return { background: "#fff8e6", color: "#9a6700", border: "1px solid #f3d68a" };
    }
    return { background: "#eef3f0", color: "#173b2b", border: "1px solid #cddbd3" };
  };
 
  const loadMyReports = async () => {
    if (!user) return;
    setMyReportsLoading(true);
    setMyReportsError("");
    try {
      const { data, error } = await supabase
        .from("reports")
        .select("id, target, reason, description, status, created_at, updated_at")
        .eq("reporter_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setMyReports(data || []);
    } catch (error) {
      console.error("Şikâyet geçmişi alınamadı:", error);
      setMyReportsError("Şikâyet geçmişi yüklenemedi. reports tablosunun SELECT RLS politikasını kontrol edin. " + error.message);
    } finally {
      setMyReportsLoading(false);
    }
  };
 
  const submitReport = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!reportTarget.trim() || !reportDescription.trim()) {
      setReportFeedback("Lütfen ilgili hesap/içerik alanını ve açıklamayı doldurun.");
      return;
    }
    setReportSending(true);
    setReportFeedback("");
    try {
      const { error } = await supabase.from("reports").insert({
        reporter_id: user.id,
        target: reportTarget.trim(),
        reason: reportReason,
        description: reportDescription.trim(),
        status: "received",
      });
      if (error) throw error;
      setReportFeedback("Şikâyetiniz alındı. Şikâyetlerim bölümünden durumunu takip edebilirsiniz.");
      setReportTarget("");
      setReportDescription("");
      await loadMyReports();
    } catch (error) {
      console.error("Şikâyet gönderilemedi:", error);
      setReportFeedback("Şikâyet kaydedilemedi. reports tablosunun alanlarını ve RLS izinlerini kontrol edin. " + error.message);
    } finally {
      setReportSending(false);
    }
  };
 
  const communityRulesContent = (
    <div className="about-content">
      <h1>Topluluk Kuralları ve Yaptırımlar</h1>
      <p>ÇEÇEN DASKÜP; Çeçen kültürünü merkeze alan, farklı kültürleri dostluk ve dayanışma etrafında buluşturan bir topluluk platformudur. Tüm üyelerimizden ve ziyaretçilerimizden topluluk kurallarına uygun, saygılı bir iletişim ortamının oluşmasına katkı sağlamalarını bekleriz. Kurallarımız üyelik öncesinde de herkesin incelemesine açıktır.</p>
      <h2>1. Davranış kuralları</h2>
      <ol>
        <li><strong>Saygılı iletişim:</strong> Hakaret, aşağılama, tehdit, taciz, zorbalık ve hedef gösterme yasaktır.</li>
        <li><strong>Nefret söylemi ve ayrımcılık:</strong> Köken, kimlik veya kişisel özellikler üzerinden nefret ve ayrımcılık içeren içeriklere izin verilmez.</li>
        <li><strong>Şiddet ve istismar:</strong> Şiddeti teşvik, terör propagandası, tehdit, cinsel istismar veya istismarı normalleştiren içerikler yasaktır.</li>
        <li><strong>Cinsel içerik:</strong> Pornografik, açık cinsel veya rıza dışı mahrem içerikler paylaşılamaz.</li>
        <li><strong>Spam, dolandırıcılık ve sahte hesap:</strong> Yanıltıcı kimlik, kimliğe bürünme, tekrarlanan istenmeyen reklam, dolandırıcılık ve kötüye kullanım yasaktır.</li>
        <li><strong>Gizlilik:</strong> Başka kişilerin adres, telefon, özel fotoğraf veya yazışmaları izinsiz yayımlanamaz.</li>
        <li><strong>Kültürel mirasa saygı:</strong> Çeçen tarihine, kültürüne ve topluluk üyelerine yönelik paylaşımlarda saygı ve iyi niyet gözetilmelidir.</li>
        <li><strong>Platform güvenliği:</strong> Güvenlik önlemlerini aşmaya, hesaplara izinsiz erişmeye veya platformun işleyişini bozmaya yönelik davranışlar yasaktır.</li>
      </ol>
      <h2>2. Yaptırım türleri</h2>
      <ul>
        <li><strong>Uyarı:</strong> İhlalin niteliği daha hafifse veya ilk kez gerçekleşmişse üyeye kural ihlali bildirilir.</li>
        <li><strong>1 günlük kısıtlama:</strong> Tekrarlanan düşük düzeyli ihlallerde üyenin platformdaki etkileşimleri 1 gün süreyle kısıtlanabilir.</li>
        <li><strong>7 günlük kısıtlama:</strong> Uyarıya rağmen devam eden veya daha belirgin zarar oluşturan davranışlarda uygulanabilir.</li>
        <li><strong>30 günlük kısıtlama:</strong> Ağır nitelikteki ihlallerde veya tekrarlanan ihlallerde uygulanabilir.</li>
        <li><strong>1 yıllık kısıtlama:</strong> Çok ağır, süreklilik gösteren veya topluluk güvenliğini ciddi biçimde etkileyen ihlallerde uygulanabilir.</li>
        <li><strong>Kalıcı engelleme:</strong> Şiddet tehdidi, istismar, ciddi taciz, dolandırıcılık, güvenliğe yönelik ağır saldırılar veya ağır ve tekrarlanan ihlallerde hesabın kalıcı olarak kapatılması uygulanabilir.</li>
      </ul>
      <h2>3. Hangi durumda hangi ceza uygulanır?</h2>
      <p>Yaptırım belirlenirken ihlalin ağırlığı, kasıt, tekrar durumu, ortaya çıkan zarar, üyeye daha önce uyarı verilip verilmediği ve topluluk güvenliğine etkisi birlikte değerlendirilir. Örneğin:</p>
      <ul>
        <li>İlk kez gerçekleşen, sınırlı etkili nezaketsiz davranış: genellikle uyarı.</li>
        <li>Uyarıdan sonra devam eden hakaret, spam veya rahatsız edici davranış: 1 veya 7 günlük kısıtlama.</li>
        <li>Tekrarlanan taciz, hedef gösterme, dolandırıcılık girişimi veya ciddi gizlilik ihlali: 30 günlük ya da 1 yıllık kısıtlama.</li>
        <li>Ağır tehdit, istismar, şiddeti teşvik, ciddi güvenlik ihlali veya ağır ve tekrarlanan ihlaller: kalıcı engelleme.</li>
      </ul>
      <p><strong>Önemli:</strong> Bu örnekler otomatik ve değişmez bir ceza tarifesi değildir. Yönetim, olayın koşullarına göre daha hafif veya daha ağır bir yaptırım seçebilir. Gerekli durumlarda hukuka aykırı içerikler ilgili mercilere bildirilebilir.</p>
      <h2>4. Şikâyet ve inceleme</h2>
      <p>Kurallara aykırı olduğunu düşündüğünüz hesap veya içerikleri Ayarlar bölümünden bildirebilirsiniz. Şikâyetler yönetim tarafından incelenir. Şikâyet sahibine inceleme sonucu, hakkında işlem yapılan üyeye ise uygulanan yaptırım ve gerekçesi bildirim yoluyla iletilir. Şikâyet göndermek, bildirimin mutlaka kabul edileceği anlamına gelmez.</p>
      <p>Platformu kullanmaya devam eden üyeler bu kurallara uymayı kabul eder. Kurallar, topluluğun ihtiyaçlarına göre güncellenebilir.</p>
    </div>
  );
 
  const renderSettingsDrawer = () => settingsDrawerOpen && (
    <div onClick={() => setSettingsDrawerOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 12000, background: "rgba(0,0,0,.42)" }}>
      <style>{`@keyframes settingsDrawerSlideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }`}</style>
      <section className="settings-drawer" onClick={(e) => e.stopPropagation()} aria-label="Ayarlar" style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "min(440px, 94vw)", overflowY: "auto", animation: "settingsDrawerSlideIn .24s ease-out", background: "#fff", boxShadow: "8px 0 28px rgba(0,0,0,.2)", padding: "22px", boxSizing: "border-box" }}>
        <style>{`
          .settings-drawer button { transition: transform .16s ease, box-shadow .16s ease, background .16s ease; font-family: inherit; }
          .settings-drawer button:not(:disabled):hover { transform: translateY(-1px); box-shadow: 0 5px 14px rgba(23,59,43,.12); }
          .settings-drawer button:disabled { opacity: .55; cursor: not-allowed !important; }
          .settings-drawer .settings-tab-btn { border: 1px solid #dce8df; background: #f6faf7; color: #294536; border-radius: 12px; padding: 10px 13px; cursor: pointer; font-weight: 700; box-shadow: 0 2px 5px rgba(23,59,43,.04); }
          .settings-drawer .settings-tab-btn.active { border-color: #173b2b; background: linear-gradient(135deg,#173b2b,#286044); color: #fff; box-shadow: 0 5px 13px rgba(23,59,43,.18); }
          .settings-drawer .settings-action-btn { border: 1px solid #d7e4da; border-radius: 11px; padding: 10px 14px; background: #f7faf8; color: #234b35; font-weight: 700; cursor: pointer; }
          .settings-drawer .settings-primary-btn { border: 1px solid #173b2b; border-radius: 11px; padding: 11px 15px; background: linear-gradient(135deg,#173b2b,#286044); color: #fff; font-weight: 700; cursor: pointer; box-shadow: 0 4px 11px rgba(23,59,43,.14); }
          .settings-drawer input, .settings-drawer select, .settings-drawer textarea { border: 1px solid #d7e2da; border-radius: 10px; padding: 11px 12px; font: inherit; }
          .settings-drawer input:focus, .settings-drawer select:focus, .settings-drawer textarea:focus { outline: 2px solid rgba(40,96,68,.18); border-color: #286044; }
          .profile-side-panel { display:flex; flex-direction:column; align-items:flex-end; justify-content:center; gap:10px; margin-left:auto; min-width:160px; }
          .profile-friend-count { display:flex; align-items:center; gap:8px; border:1px solid #dce8df; background:linear-gradient(135deg,#f7fbf8,#edf5ef); color:#173b2b; border-radius:14px; padding:11px 15px; font-weight:800; box-shadow:0 4px 12px rgba(23,59,43,.07); white-space:nowrap; }
          .profile-friend-count-button { cursor:pointer; font:inherit; font-size:1.08rem; padding:15px 19px; min-height:58px; border:2px solid #b9d0c0; }
          .profile-friend-count-button:hover:not(:disabled) { background:linear-gradient(135deg,#eaf4ed,#dcebe0); transform:translateY(-1px); box-shadow:0 7px 17px rgba(23,59,43,.14); }
          .profile-friend-count-button:disabled { opacity:.6; cursor:not-allowed; }
          .profile-friend-action { min-width:160px; border-radius:12px; padding:11px 15px; font-weight:750; cursor:pointer; transition:all .16s ease; }
          .profile-friend-action.add { border:1px solid #173b2b; background:linear-gradient(135deg,#173b2b,#286044); color:#fff; box-shadow:0 4px 12px rgba(23,59,43,.15); }
          .profile-friend-action.remove { border:1px solid #f0caca; background:#fff7f6; color:#a52b25; }
          .profile-friend-action:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 6px 15px rgba(23,59,43,.13); }
          @media (max-width:560px) { .profile-side-panel { width:100%; flex-direction:row; align-items:center; justify-content:flex-start; flex-wrap:wrap; margin-left:0; } .profile-friend-count,.profile-friend-action { min-width:0; } }
        `}</style>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, borderBottom: "1px solid #e4ebe6", paddingBottom: 14, marginBottom: 14 }}>
          <h2 style={{ margin: 0, color: "#173b2b" }}>⚙️ Ayarlar</h2>
          <button type="button" onClick={() => setSettingsDrawerOpen(false)} aria-label="Ayarları kapat" style={{ border: 0, background: "#f2f5f3", borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
          {["Hesap", "Gizlilik", "Şikâyet Et", "Şikâyetlerim", "Kurallar"].map((tab) => (
            <button key={tab} type="button" className={`settings-tab-btn ${settingsTab === tab ? "active" : ""}`} onClick={() => { setSettingsTab(tab); setReportFeedback(""); if (tab === "Şikâyetlerim") loadMyReports(); }}>{tab}</button>
          ))}
        </div>
        {settingsTab === "Hesap" && (
          <div>
            <h3>Hesap Bilgileri</h3>
            <p><strong>Ad-soyad:</strong> {`${profile?.first_name || user?.user_metadata?.first_name || ""} ${profile?.last_name || user?.user_metadata?.last_name || ""}`.trim() || "Belirtilmemiş"}</p>
            <p><strong>Kullanıcı adı:</strong> @{profile?.username || user?.user_metadata?.username || "kullanıcı"}</p>
            <p><strong>E-posta:</strong> {user?.email || "—"}</p>
            <hr />
            <h3>Şifre Değiştir</h3>
            <form onSubmit={saveSettingsPassword} style={{ display: "grid", gap: 10 }}>
              <input type="password" value={settingsCurrentPassword} onChange={(e) => setSettingsCurrentPassword(e.target.value)} placeholder="Mevcut şifren" autoComplete="current-password" required />
              <input type="password" value={settingsNewPassword} onChange={(e) => setSettingsNewPassword(e.target.value)} placeholder="Yeni şifre (en az 6 karakter)" minLength={6} autoComplete="new-password" required />
              <input type="password" value={settingsConfirmPassword} onChange={(e) => setSettingsConfirmPassword(e.target.value)} placeholder="Yeni şifreyi tekrar girin" minLength={6} autoComplete="new-password" required />
              <button type="submit" disabled={settingsSaving} className="settings-primary-btn">{settingsSaving ? "Doğrulanıyor ve güncelleniyor..." : "Şifreyi Güncelle"}</button>
            </form>
            <button type="button" onClick={handleSettingsPasswordReset} disabled={settingsSaving} className="settings-action-btn" style={{ marginTop: 10 }}>
              Şifremi Unuttum
            </button>
            <p style={{ fontSize: 12, color: "#66736b", marginTop: 6 }}>Mevcut şifreni hatırlamıyorsan kayıtlı e-posta adresine şifre sıfırlama bağlantısı gönderebilirsin.</p>
            <hr />
            <h3>Tarayıcı Bildirimleri</h3>
            <p>İzin durumu: <strong>{notificationPermission === "granted" ? "İzin verildi" : notificationPermission === "denied" ? "Engellendi" : notificationPermission === "default" ? "Henüz karar verilmedi" : "Bu tarayıcı desteklemiyor"}</strong></p>
            <button type="button" onClick={requestBrowserNotificationPermission} disabled={notificationPermission === "unsupported" || notificationPermission === "granted"} className="settings-action-btn">Bildirim İznini Kontrol Et / İzin Ver</button>
          </div>
        )}
        {settingsTab === "Gizlilik" && (
          <div>
            <h3>Varsayılan Paylaşım Görünürlüğü</h3>
            <p>Yeni gönderilerinde başlangıçta kullanılacak görünürlüğü seç.</p>
            <div style={{ display: "grid", gap: 10 }}>
              <button type="button" onClick={() => saveDefaultPostVisibility("public")} className="settings-action-btn" style={{ padding: 12, textAlign: "left", border: defaultPostVisibility === "public" ? "2px solid #173b2b" : "1px solid #dce5de", background: defaultPostVisibility === "public" ? "#eef5f0" : "#fff" }}>🌍 Herkese Açık {defaultPostVisibility === "public" ? "✓" : ""}</button>
              <button type="button" onClick={() => saveDefaultPostVisibility("friends")} className="settings-action-btn" style={{ padding: 12, textAlign: "left", border: defaultPostVisibility === "friends" ? "2px solid #173b2b" : "1px solid #dce5de", background: defaultPostVisibility === "friends" ? "#eef5f0" : "#fff" }}>👥 Sadece Arkadaşlarım {defaultPostVisibility === "friends" ? "✓" : ""}</button>
            </div>
            <hr />
            <h3>Aktiflik Bilgisi</h3>
            <p>Çevrimiçi ve son görülme bilgileri şu anda platform genelinde standart olarak açık tutulmaktadır. Bu ayar henüz kullanıcı bazında değiştirilememektedir.</p>
          </div>
        )}
        {settingsTab === "Şikâyet Et" && (
          <div>
            <h3>Hesap veya İçerik Bildir</h3>
            <form onSubmit={submitReport} style={{ display: "grid", gap: 10 }}>
              <label>Şikâyet edilen hesap veya gönderi bağlantısı</label>
              <input value={reportTarget} onChange={(e) => setReportTarget(e.target.value)} placeholder="@kullanıcı veya gönderi bağlantısı" required />
              <small style={{ color: "#66736b" }}>Bir gönderinin menüsünden “Şikâyet Et” seçersen bağlantı bu alana otomatik eklenir. Hesap şikâyetlerinde kullanıcı adını yazabilirsin.</small>
              <label>Şikâyet nedeni</label>
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                {["Terör / Şiddet", "Cinsel İstismar", "Pornografik İçerik", "Taciz / Hakaret / Küfür", "Nefret Söylemi", "Spam / Sahte Hesap"].map((reason) => <option key={reason} value={reason}>{reason}</option>)}
              </select>
              <label>Açıklama</label>
              <textarea value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} rows={5} placeholder="Şikâyetinizin nedenini açıklayın..." required />
              <button type="submit" disabled={reportSending} className="settings-primary-btn">{reportSending ? "Gönderiliyor..." : "Şikâyeti Gönder"}</button>
            </form>
            {reportFeedback && <p role="status" className="auth-message">{reportFeedback}</p>}
          </div>
        )}
        {settingsTab === "Şikâyetlerim" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <h3>Şikâyet Geçmişim</h3>
              <button type="button" onClick={loadMyReports} disabled={myReportsLoading} className="settings-action-btn" style={{ padding: "7px 10px" }}>{myReportsLoading ? "Yükleniyor..." : "Yenile"}</button>
            </div>
            <p style={{ color: "#66736b", fontSize: 13 }}>Yalnızca kendi gönderdiğin şikâyetleri ve güncel durumlarını görebilirsin.</p>
            {myReportsError && <p role="alert" className="auth-message">{myReportsError}</p>}
            {myReportsLoading ? <p>Şikâyetlerin yükleniyor...</p> : myReports.length === 0 ? <p>Henüz gönderilmiş bir şikâyetin bulunmuyor.</p> : (
              <div style={{ display: "grid", gap: 12 }}>
                {myReports.map((report) => (
                  <article key={report.id} style={{ border: "1px solid #dce5de", borderRadius: 12, padding: 12, background: "#fbfdfb" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong>{report.reason}</strong>
                      <span style={{ borderRadius: 999, padding: "5px 9px", ...getReportStatusBadgeStyle(report.status), fontSize: 12, fontWeight: 700 }}>{getReportStatusLabel(report.status)}</span>
                    </div>
                    <p style={{ margin: "8px 0", fontSize: 13, overflowWrap: "anywhere" }}><strong>Hesap / içerik:</strong> {report.target}</p>
                    <p style={{ margin: "8px 0", fontSize: 13 }}>{report.description}</p>
                    <small style={{ color: "#66736b" }}>Gönderilme: {report.created_at ? new Date(report.created_at).toLocaleString("tr-TR") : "—"}</small>
                    {report.updated_at && report.updated_at !== report.created_at && <small style={{ display: "block", color: "#66736b", marginTop: 3 }}>Son güncelleme: {new Date(report.updated_at).toLocaleString("tr-TR")}</small>}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
        {settingsTab === "Kurallar" && (
          <div>
            <h3>Topluluk Kuralları</h3>
            <ul><li>Saygılı ve ayrımcılıktan uzak iletişim kurun.</li><li>Şiddet, istismar ve pornografik içerik paylaşmayın.</li><li>Spam, sahte hesap ve dolandırıcılıktan kaçının.</li><li>Başkalarının gizliliğine ve kültürel değerlere saygı gösterin.</li></ul>
            <button type="button" className="settings-primary-btn" onClick={() => { setSettingsDrawerOpen(false); navigateToPath("/topluluk-kurallari"); }}>Tüm Topluluk Kurallarını Görüntüle</button>
          </div>
        )}
        {message && settingsTab === "Hesap" && <p className="auth-message">{message}</p>}
      </section>
    </div>
  );
 
  const renderVillageModal = () =>
    activeVillageModal && (
      <div
        onClick={() => navigateToPath("/koylerimiz")}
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
              onClick={() => navigateToPath("/koylerimiz")}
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
          <p
            style={{
              color: "#547b65",
              fontWeight: "bold",
              marginBottom: "14px",
            }}
          >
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
            {activeVillageModal.summary}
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
    );
 
  const renderCultureModal = () =>
    activeCultureModal && (
      <div
        onClick={() => navigateToPath("/kulturumuz")}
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
              onClick={() => navigateToPath("/kulturumuz")}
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
          <p
            style={{
              color: "#547b65",
              fontWeight: "bold",
              marginBottom: "14px",
            }}
          >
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
            {activeCultureModal.summary}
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
    );
 
  const renderModalShell = (isOpen, maxWidth, children) =>
    isOpen && (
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
            color: "#24352b",
            width: "100%",
            maxWidth,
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
          {children}
        </div>
      </div>
    );
 
  const renderPublicModals = () => (
    <>
      {renderModalShell(showAbout, "850px", hakkimizdaIcerigi)}
      {renderModalShell(showCulture, "850px", kulturumuzIcerigi)}
      {renderModalShell(showContact, "850px", iletisimIcerigi)}
      {renderModalShell(showCommunityRules, "850px", communityRulesContent)}
      {renderModalShell(
        showVillages,
        "1000px",
        <>
          <h2>Köylerimiz</h2>
          <p>
            Köylerimizi keşfedin, kültürümüzü ve ortak değerlerimizi yaşatın.
          </p>
          {villageNoticeBox}
          <div className="koyler-grid">
            {VILLAGES_DATA.map((village, index) => (
              <div
                className="koy-card"
                key={index}
                onClick={() => openVillageDetail(village)}
              >
                <div className="koy-card-image">📷</div>
                <h3>{village.name}</h3>
                <p>
                  {village.district} / {village.province}
                </p>
                <span>Köyü İncele →</span>
              </div>
            ))}
          </div>
        </>
      )}
      {renderVillageModal()}
      {renderCultureModal()}
    </>
  );
 
  const renderAdminPanel = () => {
    if (!isAdmin) {
      return (
        <div className="coming-soon">
          <div>🛡️</div>
          <h2>Yetkisiz Erişim</h2>
          <p>ÇEÇEN DASKÜP Yönetici Paneli yalnızca yetkili yöneticilere açıktır.</p>
          <button type="button" onClick={() => setActivePage("Akış")}>
            Ana Akışa Dön
          </button>
        </div>
      );
    }
 
    return (
      <div
        className="feed"
        style={{ display: "flex", flexDirection: "column", gap: "16px" }}
      >
        <div
          className="composer-card"
          style={{
            marginBottom: 0,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: "#173b2b" }}>
              🛡️ ÇEÇEN DASKÜP Yönetici Paneli
            </h2>
            <p style={{ margin: "4px 0 0", color: "#54655c", fontSize: "0.9rem" }}>
              Gelen şikâyetleri inceleyin, durumlarını güncelleyin ve üye profillerine geçin.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAdminReports}
            disabled={adminReportsLoading}
            style={{
              padding: "9px 16px",
              borderRadius: "999px",
              border: "1.5px solid #173b2b",
              background: "#f4f9f6",
              color: "#173b2b",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {adminReportsLoading ? "Yenileniyor..." : "🔄 Listeyi Yenile"}
          </button>
        </div>
 
        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          {[
            {
              key: "active",
              label: `Aktif şikâyetler (${adminReports.filter((r) => ["received", "reviewing"].includes(r.status)).length})`,
            },
            {
              key: "resolved",
              label: `Sonuçlandırılanlar (${adminReports.filter((r) => ["accepted", "rejected"].includes(r.status)).length})`,
            },
          ].map((tab) => {
            const active = adminStatusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setAdminStatusFilter(tab.key);
                  setAdminReportPage(0);
                  setSelectedAdminReport(null);
                }}
                style={{
                  padding: "8px 14px",
                  borderRadius: "999px",
                  border: active ? "1.5px solid #173b2b" : "1px solid #dce5de",
                  background: active ? "#173b2b" : "#ffffff",
                  color: active ? "#ffffff" : "#294536",
                  fontWeight: 700,
                  fontSize: "0.84rem",
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
 
        {adminReportsError && (
          <p role="alert" className="auth-message">
            {adminReportsError}
          </p>
        )}
 
        {adminFeedback && (
          <div
            role="status"
            style={{
              background: "#eef7f1",
              border: "1px solid #c3dfd0",
              color: "#173b2b",
              padding: "10px 14px",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.88rem",
            }}
          >
            {adminFeedback}
          </div>
        )}
 
        {selectedAdminReport && (
          <section
            className="post-card"
            style={{
              border: "2px solid #173b2b",
              background: "#fafdfb",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
                marginBottom: "10px",
              }}
            >
              <h3 style={{ margin: 0, color: "#173b2b" }}>
                📄 Şikâyet Detayı
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    borderRadius: "999px",
                    padding: "4px 10px",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    ...getReportStatusBadgeStyle(selectedAdminReport.status),
                  }}
                >
                  {getReportStatusLabel(selectedAdminReport.status)} ({selectedAdminReport.status})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAdminReport(null)}
                  style={{
                    border: "1px solid #d5dfd9",
                    background: "#fff",
                    borderRadius: "8px",
                    padding: "4px 10px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  ✕ Kapat
                </button>
              </div>
            </div>
 
            <div style={{ display: "grid", gap: "6px", fontSize: "0.9rem" }}>
              <div>
                <strong>Hedef:</strong>{" "}
                <span style={{ overflowWrap: "anywhere" }}>
                  {selectedAdminReport.target}
                </span>
              </div>
              <div>
                <strong>Neden:</strong> {selectedAdminReport.reason}
              </div>
              <div>
                <strong>Şikâyet Eden:</strong>{" "}
                {selectedAdminReport.reporter_profile?.username
                  ? `@${selectedAdminReport.reporter_profile.username}`
                  : selectedAdminReport.reporter_id || "—"}
              </div>
              <div>
                <strong>Oluşturulma:</strong>{" "}
                {selectedAdminReport.created_at
                  ? new Date(selectedAdminReport.created_at).toLocaleString("tr-TR")
                  : "—"}
              </div>
              {selectedAdminReport.updated_at && (
                <div>
                  <strong>Son Güncelleme:</strong>{" "}
                  {new Date(selectedAdminReport.updated_at).toLocaleString("tr-TR")}
                </div>
              )}
              <div style={{ marginTop: "6px" }}>
                <strong>Açıklama:</strong>
                <p
                  style={{
                    margin: "6px 0 0",
                    padding: "10px 12px",
                    background: "#ffffff",
                    borderRadius: "10px",
                    border: "1px solid #e1e8e4",
                    whiteSpace: "pre-line",
                  }}
                >
                  {selectedAdminReport.description}
                </p>
              </div>
            </div>
 
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                marginTop: "14px",
              }}
            >
              {! ["accepted", "rejected"].includes(selectedAdminReport.status) && <>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => updateAdminReportStatus(selectedAdminReport.id, "reviewing")}
                  style={{ padding: "8px 14px", borderRadius: "999px", border: "1px solid #e0b84c", background: "#fff8e6", color: "#8a5a00", fontWeight: 700, cursor: "pointer" }}
                >
                  🔍 İncelemeye Al
                </button>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => openSanctionDialog(selectedAdminReport)}
                  style={ACCEPT_BTN_STYLE}
                >
                  ⚖️ Ceza Ver ve Kabul Et
                </button>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => updateAdminReportStatus(selectedAdminReport.id, "rejected")}
                  style={REJECT_BTN_STYLE}
                >
                  ❌ Reddet
                </button>
              </>}
              { ["accepted", "rejected"].includes(selectedAdminReport.status) && (
                <p style={{ margin: 0, color: "#52645a", fontWeight: 600 }}>Bu şikâyet sonuçlandırıldı; karar kilitlendi.</p>
              )}
              <button
                type="button"
                onClick={() => handleGoToReportedMemberProfile(selectedAdminReport)}
                style={{
                  padding: "9px 16px",
                  borderRadius: "999px",
                  border: "1.5px solid #173b2b",
                  background: "#ffffff",
                  color: "#173b2b",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                👤 Şikâyet Edilen Üyenin Profiline Git
              </button>
            </div>
          </section>
        )}
 
        <div className="post-card">
          <h3 style={{ marginTop: 0, color: "#173b2b" }}>
            📋 Gelen Şikâyetler ({filteredAdminReports.length})
          </h3>
 
          {adminReportsLoading ? (
            <p>Şikâyetler yükleniyor...</p>
          ) : filteredAdminReports.length === 0 ? (
            <p style={{ color: "#68746c" }}>
              Seçili filtrede şikâyet bulunmuyor.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {paginatedAdminReports.map((report) => {
                const isBusy = adminActionBusyId === report.id;
                return (
                  <article
                    key={report.id}
                    style={{
                      border:
                        selectedAdminReport?.id === report.id
                          ? "1.5px solid #173b2b"
                          : "1px solid #dce5de",
                      borderRadius: "12px",
                      padding: "12px 14px",
                      background: "#ffffff",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <strong>{report.reason}</strong>
                        <div
                          style={{
                            fontSize: "0.84rem",
                            color: "#45584e",
                            marginTop: "2px",
                            overflowWrap: "anywhere",
                          }}
                        >
                          Hedef: <strong>{report.target}</strong>
                        </div>
                      </div>
                      <span
                        style={{
                          borderRadius: "999px",
                          padding: "4px 10px",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          ...getReportStatusBadgeStyle(report.status),
                        }}
                      >
                        {getReportStatusLabel(report.status)}
                      </span>
                    </div>
 
                    <p
                      style={{
                        margin: "8px 0",
                        fontSize: "0.86rem",
                        color: "#293830",
                      }}
                    >
                      {report.description}
                    </p>
 
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                        marginTop: "10px",
                      }}
                    >
                      <small style={{ color: "#68746c" }}>
                        {report.created_at
                          ? new Date(report.created_at).toLocaleString("tr-TR")
                          : "—"}
                      </small>
 
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAdminReport(report);
                            setTargetHistorySearch(report.target || "");
                          }}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #c5d4cb",
                            background: "#f5f9f6",
                            color: "#173b2b",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          🔍 Detay
                        </button>
                        {! ["accepted", "rejected"].includes(report.status) && <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateAdminReportStatus(report.id, "reviewing")
                          }
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #e0b84c",
                            background: "#fff8e6",
                            color: "#8a5a00",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          İncelemeye Al
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setSelectedAdminReport(report);
                            openSanctionDialog(report);
                          }}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "none",
                            background: "#173b2b",
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          Ceza Ver / Kabul Et
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateAdminReportStatus(report.id, "rejected")
                          }
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #f0c2c2",
                            background: "#fff5f5",
                            color: "#b42318",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          Reddet
                        </button>
                        </>}
                        <button
                          type="button"
                          onClick={() => handleGoToReportedMemberProfile(report)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "999px",
                            border: "1px solid #173b2b",
                            background: "#ffffff",
                            color: "#173b2b",
                            fontWeight: 700,
                            fontSize: "0.8rem",
                            cursor: "pointer",
                          }}
                        >
                          👤 Profil
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {!adminReportsLoading && filteredAdminReports.length > ADMIN_REPORTS_PER_PAGE && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 16 }}>
              <button type="button" disabled={adminReportPage === 0} onClick={() => setAdminReportPage((p) => Math.max(0, p - 1))}>← Önceki</button>
              <span>{adminReportPage + 1} / {adminReportPageCount}</span>
              <button type="button" disabled={adminReportPage + 1 >= adminReportPageCount} onClick={() => setAdminReportPage((p) => Math.min(adminReportPageCount - 1, p + 1))}>Sonraki →</button>
            </div>
          )}
        </div>
 
        <div className="post-card">
          <h3 style={{ marginTop: 0, color: "#173b2b" }}>
            🕒 Şikâyet Geçmişi
          </h3>
          <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "12px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              value={targetHistorySearch}
              onChange={(e) => setTargetHistorySearch(e.target.value)}
              placeholder="@kullanıcı veya hedef bağlantısına göre geçmiş ara..."
              style={{
                flex: 1,
                minWidth: "220px",
                padding: "8px 12px",
                borderRadius: "10px",
                border: "1px solid #d5dfd9",
              }}
            />
            {targetHistorySearch && (
              <button
                type="button"
                onClick={() => setTargetHistorySearch("")}
                style={{
                  padding: "8px 12px",
                  borderRadius: "10px",
                  border: "1px solid #d5dfd9",
                  background: "#f5f7f6",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Temizle
              </button>
            )}
          </div>
 
          {reportHistoryForCurrentContext.length === 0 ? (
            <p style={{ color: "#68746c" }}>
              Bu kriterle eşleşen geçmiş şikâyet kaydı bulunamadı.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "8px" }}>
              {reportHistoryForCurrentContext.map((item) => (
                <div
                  key={`hist-${item.id}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid #e3ebe6",
                    background: "#fbfdfb",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: "0.86rem",
                        fontWeight: 700,
                        color: "#173b2b",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.target} — {item.reason}
                    </div>
                    <small style={{ color: "#68746c" }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString("tr-TR")
                        : "—"}
                    </small>
                  </div>
                  <span
                    style={{
                      borderRadius: "999px",
                      padding: "4px 10px",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      ...getReportStatusBadgeStyle(item.status),
                    }}
                  >
                    {getReportStatusLabel(item.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
 
        {sanctionModalReport && (
          <div className="sanction-modal-backdrop" role="presentation">
            <section className="sanction-modal" role="dialog" aria-modal="true" aria-labelledby="sanction-modal-title">
              <div className="sanction-modal-header">
                <div>
                  <h3 id="sanction-modal-title">⚖️ Şikâyeti Kabul Et ve Ceza Uygula</h3>
                  <p>Hedef: {sanctionModalReport.target}</p>
                </div>
                <button type="button" className="sanction-close-btn" onClick={() => setSanctionModalReport(null)} disabled={sanctionSubmitting}>✕</button>
              </div>
 
              <label htmlFor="sanction-type">Uygulanacak işlem</label>
              <select id="sanction-type" value={sanctionType} onChange={(e) => setSanctionType(e.target.value)} disabled={sanctionSubmitting}>
                <option value="warning">Uyarı</option>
                <option value="1_day">1 gün kısıtlama</option>
                <option value="7_days">7 gün kısıtlama</option>
                <option value="30_days">30 gün kısıtlama</option>
                <option value="1_year">1 yıl kısıtlama</option>
                <option value="permanent">Kalıcı engelleme</option>
              </select>
 
              <label htmlFor="sanction-reason">Ceza gerekçesi</label>
              <textarea id="sanction-reason" rows={4} value={sanctionReason} onChange={(e) => setSanctionReason(e.target.value)} placeholder="Ceza gerekçesini açıklayın..." disabled={sanctionSubmitting} />
 
              <p className="sanction-modal-note">
                {sanctionType === "warning" && "Uyarı kaydedilecek ve üyenin uyarı sayısı bir artırılacak."}
                {sanctionType === "1_day" && "Üyenin etkileşimleri 1 gün boyunca kısıtlanacak."}
                {sanctionType === "7_days" && "Üyenin etkileşimleri 7 gün boyunca kısıtlanacak."}
                {sanctionType === "30_days" && "Üyenin etkileşimleri 30 gün boyunca kısıtlanacak."}
                {sanctionType === "1_year" && "Üyenin etkileşimleri 365 gün boyunca kısıtlanacak."}
                {sanctionType === "permanent" && "Üyenin hesabı kalıcı olarak engellenecek."}
              </p>
 
              <div className="sanction-modal-actions">
                <button type="button" className="sanction-cancel-btn" onClick={() => setSanctionModalReport(null)} disabled={sanctionSubmitting}>Vazgeç</button>
                <button type="button" className="sanction-submit-btn" onClick={applySanctionToReport} disabled={sanctionSubmitting || !sanctionReason.trim()}>
                  {sanctionSubmitting ? "Uygulanıyor..." : "Cezayı Uygula ve Şikâyeti Kabul Et"}
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  };
 
  if (!authReady) {
    return (
      <div className="auth-card">
        <h2>ÇEÇEN DASKÜP</h2>
        <p>Yükleniyor...</p>
      </div>
    );
  }
 
  if (isResettingPassword) {
    return (
      <section id="uyelik" className="auth-section">
        <div className="auth-card">
          <div className="auth-icon">
            <img
              src="/cecen-logo.png.png"
              alt="ÇEÇEN DASKÜP"
              style={{ width: "100px", height: "100px", objectFit: "contain" }}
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
            <button type="submit" disabled={loading} className="auth-submit">
              {loading ? "Kaydediliyor..." : "YENİ ŞİFREMİ KAYDET"}
            </button>
          </form>
          {message && <p className="auth-message">{message}</p>}
        </div>
      </section>
    );
  }
 
  if (showSocialMedia) {
    return (
      <div className={user ? "social-app" : "social-app guest-view"}>
        <header
          className="social-header"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            padding: "10px 20px",
            flexWrap: "wrap",
          }}
        >
          <div
            className="social-brand social-brand--left"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "14px",
              textAlign: "left",
              flex: "1 1 360px",
            }}
          >
            <img
              className="social-wolf-silhouette"
              src="/wolf-silhouette.png"
              alt="Kurt silüeti"
            />
            <div className="social-header-title">
            </div>
          </div>
          <button
            type="button"
            className="mobile-menu-trigger"
            aria-label="Menüyü aç"
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setDockOpen(false);
              setMobileQuickPanel(null);
              setMobileMenuOpen((open) => !open);
            }}
          >
            <span>☰</span>
          </button>
          {!user && <div style={{ display: "flex", alignItems: "center", gap: "10px", marginLeft: "auto" }}>
            <button type="button" onClick={() => { setMode("login"); setMessage(""); setShowAuthModal(true); }} style={{ border: "2px solid #7f1d2d", background: "#7f1d2d", color: "#fff", borderRadius: 11, padding: "11px 18px", fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>Giriş Yap</button>
            <button type="button" onClick={() => { setMode("register"); setMessage(""); setShowAuthModal(true); }} style={{ border: "2px solid #7f1d2d", background: "#7f1d2d", color: "#fff", borderRadius: 11, padding: "11px 18px", fontWeight: 900, cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,.2)" }}>Üye Ol</button>
          </div>}
        </header>
 
        {renderPublicModals()}
        {user && renderSettingsDrawer()}
        {friendListModalUser && (
          <div onClick={() => setFriendListModalUser(null)} style={{ position: "fixed", inset: 0, zIndex: 13000, background: "rgba(0,0,0,.48)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <section role="dialog" aria-modal="true" aria-label={`${friendListModalUser.name} arkadaş listesi`} onClick={(e) => e.stopPropagation()} style={{ width: "min(520px, 96vw)", maxHeight: "80vh", overflowY: "auto", background: "#fff", borderRadius: 18, padding: 20, boxShadow: "0 18px 50px rgba(0,0,0,.24)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
                <h3 style={{ margin: 0, color: "#173b2b" }}>👥 {friendListModalUser.name} — Arkadaşları</h3>
                <button type="button" onClick={() => setFriendListModalUser(null)} aria-label="Kapat" style={{ border: 0, background: "#f1f5f2", borderRadius: 9, padding: "8px 12px", cursor: "pointer" }}>✕</button>
              </div>
              {friendListModalLoading ? <p>Arkadaş listesi yükleniyor...</p> : null}
              {friendListModalError ? <p style={{ color: "#a52b25" }}>{friendListModalError}</p> : null}
              {!friendListModalLoading && !friendListModalError && friendListModalProfiles.length === 0 ? <p>Henüz kabul edilmiş arkadaşlık bulunmuyor.</p> : null}
              <div style={{ display: "grid", gap: 9 }}>
                {friendListModalProfiles.map((person) => (
                  <button key={person.id} type="button" onClick={() => { setFriendListModalUser(null); openUserProfile(person.id); }} style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", border: "1px solid #e0e9e3", background: "#fbfdfb", borderRadius: 12, padding: 10, cursor: "pointer" }}>
                    {renderPersonAvatar(person, 46)}
                    <span style={{ minWidth: 0 }}><strong>{`${person.first_name || ""} ${person.last_name || ""}`.trim() || person.username || "Üye"}</strong><small style={{ display: "block", color: "#68746c" }}>@{person.username || "kullanıcı"}</small></span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
 
        <div className="social-layout">
          <aside className={`social-sidebar ${mobileMenuOpen ? "mobile-menu-open" : ""}`}>
            <div
              className="member-info"
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "16px 12px 10px",
              }}
            >
              <div
                className={`member-avatar ${
                  profile?.avatar_url ? "has-photo" : "is-emoji"
                }`}
                style={{
                  width: "128px",
                  height: "128px",
                  borderRadius: "50%",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "3px solid #173b2b",
                  boxShadow: "0 6px 16px rgba(23, 59, 43, 0.16)",
                  fontSize: "3.2rem",
                  background: "#eef5f0",
                }}
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Profil fotoğrafı"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  "🐺"
                )}
              </div>
            </div>
            <h3>MENÜ</h3>
            {MENU_ITEMS.filter((item) => item.name !== "Yönetici Paneli" || isAdmin).map((item, index) => (
              <React.Fragment key={item.name}>
                {index === 7 && (
                  <h3 className="menu-section-title">DİĞER BÖLÜMLER</h3>
                )}
                <button
                  type="button"
                  className={
                    activePage === item.name ? "side-link active" : "side-link"
                  }
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    setMobileQuickPanel(null);
                    const guestPublicPages = ["Akış", "Köylerimiz", "Kültürümüz", "Hakkımızda", "Kurallar"];
                    if (!user && !guestPublicPages.includes(item.name)) {
                      setMode("login");
                      setMessage("Bu bölümü kullanabilmek için giriş yapın veya üye olun.");
                      setShowAuthModal(true);
                      return;
                    }
                    if (item.name === "Profilim") {
                      const ownUsername = String(profile?.username || user?.user_metadata?.username || "").trim();
                      navigateToPath(ownUsername ? `/${encodeURIComponent(ownUsername)}` : "/profilim");
                      setActivePage("Profilim");
                      return;
                    }
                    if (item.name === "Ayarlar") {
                      navigateToPath("/ayarlar");
                      setSettingsTab("Hesap");
                      setSettingsDrawerOpen(true);
                      return;
                    }
                    if (item.name === "Yönetici Paneli") {
                      navigateToPath("/yonetici-paneli");
                      setActivePage("Yönetici Paneli");
                      setAdminFeedback("");
                      loadAdminReports();
                      return;
                    }
                    if (item.path) navigateToPath(item.path);
                    if (item.name === "Akış") {
                      setActivePage("Akış");
                      return;
                    }
                    if (item.name === "Kültürümüz") {
                      navigateToPath("/kulturumuz");
                      return;
                    }
                    if (item.name === "Köylerimiz") {
                      navigateToPath("/koylerimiz");
                      return;
                    }
                    if (item.name === "Hakkımızda") {
                      navigateToPath("/hakkimizda");
                      return;
                    }
                    if (item.name === "Kurallar") {
                      navigateToPath("/topluluk-kurallari");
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
                  {!user && !["Akış", "Köylerimiz", "Kültürümüz", "Hakkımızda", "Kurallar"].includes(item.name) && (
                    <span className="guest-menu-lock" aria-label="Giriş gerekli">🔒</span>
                  )}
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
                  {item.name === "Bildirimler" && (incomingProfiles.length + userNotifications.filter((n) => !n.is_read).length) > 0 && (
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
                      {(incomingProfiles.length + userNotifications.filter((n) => !n.is_read).length) > 99
                        ? "99+"
                        : incomingProfiles.length + userNotifications.filter((n) => !n.is_read).length}
                    </span>
                  )}
                </button>
              </React.Fragment>
            ))}
            <button
              type="button"
              className="side-link side-home-link"
              onClick={() => {
                setMobileMenuOpen(false);
                setMobileQuickPanel(null);
                navigateToPath("/");
              }}
            >
              <span>🏡</span>
              <span>İlk Karşılama Sayfası</span>
            </button>
            {user ? (
              <>
                <button type="button" className="side-logout" onClick={handleLogout} disabled={loading}>
                  🚪 Çıkış Yap
                </button>
              </>
            ) : (
              <div className="guest-sidebar-auth">
              </div>
            )}
          </aside>
 
          <main className="social-main">
            <div className="social-welcome">
              <h2>
                Hoş geldin,{" "}
                {user
                  ? (profile?.first_name || user.user_metadata?.first_name || "ÇEÇEN DASKÜP üyesi")
                  : "Ziyaretçi"}
                ! 🐺
              </h2>
              <p>
                {user ? "ÇEÇEN DASKÜP ailesine hoş geldin. Birlikte daha güçlüyüz!" : "Topluluğun herkese açık paylaşımlarını keşfet."}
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
 
            {activePage === "Akış" && (
              <div
                className="feed"
                style={{ display: "flex", flexDirection: "column", gap: "12px" }}
              >
                {user ? <form
                  onSubmit={createPost}
                  className="composer-card"
                  style={{ marginBottom: 0 }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      borderRadius: "999px",
                      border: "1.5px solid #dce5de",
                      overflow: "hidden",
                      background: "#f1f5f2",
                      padding: "3px",
                      marginBottom: "12px",
                      gap: "4px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPostVisibility("public")}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "999px",
                        border:
                          postVisibility === "public"
                            ? "1.5px solid #173b2b"
                            : "1.5px solid transparent",
                        background:
                          postVisibility === "public" ? "#ffffff" : "transparent",
                        color: postVisibility === "public" ? "#173b2b" : "#6b7b72",
                        fontWeight: postVisibility === "public" ? 700 : 500,
                        fontSize: "0.86rem",
                        cursor: "pointer",
                        boxShadow:
                          postVisibility === "public"
                            ? "0 1px 4px rgba(0,0,0,0.08)"
                            : "none",
                        transition: "all 0.2s ease",
                      }}
                    >
                      🌍 Herkese Açık
                    </button>
 
                    <button
                      type="button"
                      onClick={() => setPostVisibility("friends")}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "999px",
                        border: "1.5px solid transparent",
                        background:
                          postVisibility === "friends" ? "#173b2b" : "transparent",
                        color: postVisibility === "friends" ? "#ffffff" : "#6b7b72",
                        fontWeight: postVisibility === "friends" ? 700 : 500,
                        fontSize: "0.86rem",
                        cursor: "pointer",
                        boxShadow:
                          postVisibility === "friends"
                            ? "0 1px 4px rgba(23, 59, 43, 0.25)"
                            : "none",
                        transition: "all 0.2s ease",
                      }}
                    >
                      👥 Sadece Arkadaşlarım
                    </button>
                  </div>
 
                  <h3>🐺 Aklından neler geçiyor?</h3>
                  <textarea
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    placeholder="Bir şeyler paylaş..."
                    rows={4}
                  />
                  <input
                    ref={postImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePostImageChange}
                    style={{ display: "none" }}
                  />
                  {postImagePreview && (
                    <div
                      style={{
                        position: "relative",
                        marginTop: "10px",
                        borderRadius: "12px",
                        overflow: "hidden",
                        border: "1px solid #dce5de",
                        background: "#ffffff",
                      }}
                    >
                      <img
                        src={postImagePreview}
                        alt="Seçilen fotoğraf önizlemesi"
                        style={{
                          display: "block",
                          width: "100%",
                          maxHeight: "360px",
                          objectFit: "contain",
                          background: "#ffffff",
                        }}
                      />
                      <button
                        type="button"
                        onClick={clearSelectedPostImage}
                        style={{
                          position: "absolute",
                          top: "8px",
                          right: "8px",
                          padding: "5px 10px",
                          borderRadius: "999px",
                          border: "none",
                          background: "rgba(0, 0, 0, 0.72)",
                          color: "#fff",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        ✕ Kaldır
                      </button>
                    </div>
                  )}
 
                  <div
                    className="composer-footer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => postImageInputRef.current?.click()}
                      disabled={loading || postImageUploading}
                      style={{
                        padding: "8px 14px",
                        borderRadius: "999px",
                        border: "1.5px solid #cfe0d5",
                        background: "#f5faf7",
                        color: "#173b2b",
                        fontWeight: 600,
                        fontSize: "0.86rem",
                        cursor: "pointer",
                      }}
                    >
                      {postImageFile ? "📷 Fotoğrafı Değiştir" : "📷 Fotoğraf Ekle"}
                    </button>
 
                    <button
                      type="submit"
                      disabled={
                        loading ||
                        postImageUploading ||
                        (!postText.trim() && !postImageFile)
                      }
                      className="composer-submit"
                    >
                      {postImageUploading
                        ? "Fotoğraf Yükleniyor..."
                        : loading
                          ? "Paylaşılıyor..."
                          : "📢 Paylaş"}
                    </button>
                  </div>
                </form> : (
                  <div className="composer-card guest-composer-prompt">
                    <h3>🐺 Topluluğa katılın</h3>
                    <p>Paylaşım yapmak için lütfen giriş yapınız veya üye olunuz. Herkese açık gönderileri görüntülemeye devam edebilirsiniz.</p>
                  </div>
                )}
 
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {user && <div className="feed-tabs-bar" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      onClick={() => setFeedTab("community")}
                      className={`feed-tab-btn ${
                        feedTab === "community" ? "active" : ""
                      }`}
                    >
                      <span>🌍 Topluluk</span>
                      <small>Herkesin Paylaşımlarını Gör</small>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedTab("friends")}
                      className={`feed-tab-btn ${
                        feedTab === "friends" ? "active" : ""
                      }`}
                    >
                      <span>👥 Arkadaşlarım</span>
                      <small>Sadece Arkadaş Paylaşımlarını Gör</small>
                    </button>
                  </div>}
 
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
              </div>
            )}
 
            {activePage === "Yönetici Paneli" && renderAdminPanel()}
 
            {activePage === "Profilim" && (
              <div className="profile-page">
                <div
                  className="profile-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 24,
                    flexWrap: "wrap",
                  }}
                >
                  <div className="profile-left">
                    <div className="profile-avatar-wrapper">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt="Profil fotoğrafı"
                          className="profile-avatar-image"
                        />
                      ) : (
                        <div className="profile-avatar-placeholder">🐺</div>
                      )}
                    </div>
                    <h2>
                      {profile?.first_name || user.user_metadata?.first_name}{" "}
                      {profile?.last_name || user.user_metadata?.last_name}
                    </h2>
                    <p className="profile-username">@{getUsername()}</p>
                    <p
                      className="profile-email"
                      style={{
                        margin: "4px 0 0",
                        fontSize: "0.85rem",
                        color: "#68746c",
                        wordBreak: "break-all",
                      }}
                    >
                      {user.email}
                    </p>
                  </div>
 
                  <div
                    className="profile-actions-column"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "stretch",
                      gap: 12,
                      width: 240,
                      minWidth: 220,
                      marginLeft: "auto",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openFriendList(null, true)}
                      aria-label="Arkadaş listemi görüntüle"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        width: "100%",
                        minHeight: 50,
                        padding: "12px 20px",
                        borderRadius: 999,
                        border: "1.5px solid #d5e4da",
                        background: "#f2f7f4",
                        color: "#173b2b",
                        fontWeight: 700,
                        fontSize: "1rem",
                        cursor: "pointer",
                      }}
                    >
                      <span>👥</span>
                      <span>{friendProfiles.length} Arkadaş →</span>
                    </button>
 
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
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        width: "100%",
                        minHeight: 50,
                        padding: "12px 20px",
                        borderRadius: 999,
                        border: "none",
                        background: "linear-gradient(135deg, #173b2b 0%, #205638 100%)",
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "0.88rem",
                        cursor: "pointer",
                      }}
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
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          width: "100%",
                          minHeight: 50,
                          padding: "12px 20px",
                          borderRadius: 999,
                          border: "1.5px solid #f2c8c8",
                          background: "#fff6f6",
                          color: "#b42318",
                          fontWeight: 700,
                          fontSize: "0.88rem",
                          cursor: "pointer",
                        }}
                      >
                        🗑️ Fotoğrafı Kaldır
                      </button>
                    )}
                  </div>
                </div>
                <div className="feed">
                  <h3>📢 Paylaşımlarım</h3>
                  {posts.filter((p) => p.user_id === user.id).length === 0 ? (
                    <p>Henüz bir paylaşım yapmadınız.</p>
                  ) : (
                    posts
                      .filter((p) => p.user_id === user.id)
                      .map(renderPost)
                  )}
                </div>
              </div>
            )}
 
            {activePage === "ÜyeProfili" && (
              <div className="profile-page">
                <button
                  type="button"
                  onClick={() => {
  setViewedProfile(null);
  setViewedProfileFriendCount(null);
  setProfileUsernameFromUrl("");
 
  if (window.location.pathname !== "/") {
    window.history.pushState({}, "", "/");
  }
 
  setActivePage("Akış");
}}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "9px 18px",
                    marginBottom: "14px",
                    borderRadius: 999,
                    border: "1.5px solid #d5e4da",
                    background: "#ffffff",
                    color: "#173b2b",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                  }}
                >
                  ← Akışa Dön
                </button>
                {viewedProfileLoading ? (
                  <p>Profil yükleniyor...</p>
                ) : viewedProfile ? (
                  <>
                    <div
                      className="profile-card"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 24,
                        flexWrap: "wrap",
                      }}
                    >
                      <div className="profile-left">
                        <div className="profile-avatar-wrapper">
                          {viewedProfile.avatar_url ? (
                            <img
                              src={viewedProfile.avatar_url}
                              alt="Profil fotoğrafı"
                              className="profile-avatar-image"
                            />
                          ) : (
                            <div className="profile-avatar-placeholder">🐺</div>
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
 
                      <div
                        className="profile-actions-column"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "stretch",
                          gap: 12,
                          width: 240,
                          minWidth: 220,
                          marginLeft: "auto",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => openFriendList(viewedProfile)}
                          disabled={viewedProfileFriendCount === null}
                          aria-label="Bu üyenin arkadaş listesini görüntüle"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                            width: "100%",
                            minHeight: 50,
                            padding: "12px 20px",
                            borderRadius: 999,
                            border: "1.5px solid #d5e4da",
                            background: "#f2f7f4",
                            color: "#173b2b",
                            fontWeight: 700,
                            fontSize: "1rem",
                            cursor: "pointer",
                          }}
                        >
                          <span>👥</span>
                          <span>
                            {viewedProfileFriendCount === null
                              ? "Sayı yüklenemedi"
                              : `${viewedProfileFriendCount} Arkadaş →`}
                          </span>
                        </button>
 
                        {(() => {
                          const relation = friendships.find(
                            (item) =>
                              (item.requester_id === user.id &&
                                item.receiver_id === viewedProfile.id) ||
                              (item.requester_id === viewedProfile.id &&
                                item.receiver_id === user.id)
                          );
                          return relation?.status === "accepted" ? (
                            <button
                              type="button"
                              onClick={() => removeFriend(viewedProfile.id)}
                              disabled={friendActionLoading}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 8,
                                width: "100%",
                                minHeight: 50,
                                padding: "12px 20px",
                                borderRadius: 999,
                                border: "1.5px solid #f2c8c8",
                                background: "#fff6f6",
                                color: "#b42318",
                                fontWeight: 700,
                                fontSize: "0.88rem",
                                cursor: "pointer",
                              }}
                            >
                              {friendActionLoading ? "İşleniyor..." : "🗑️ Arkadaşı Sil"}
                            </button>
                          ) : relation?.status === "pending" ? (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "100%",
                                minHeight: 50,
                                padding: "12px 20px",
                                borderRadius: 999,
                                border: "1.5px solid #dce5de",
                                background: "#f7faf8",
                                color: "#54655c",
                                fontWeight: 700,
                                fontSize: "0.94rem",
                              }}
                            >
                              {relation.requester_id === user.id
                                ? "⌛ İstek gönderildi"
                                : "⌛ Gelen istek"}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => sendFriendRequest(viewedProfile.id)}
                              disabled={friendActionLoading}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 8,
                                width: "100%",
                                minHeight: 50,
                                padding: "12px 20px",
                                borderRadius: 999,
                                border: "none",
                                background:
                                  "linear-gradient(135deg, #173b2b 0%, #205638 100%)",
                                color: "#ffffff",
                                fontWeight: 700,
                                fontSize: "0.88rem",
                                cursor: "pointer",
                              }}
                            >
                              {friendActionLoading
                                ? "Gönderiliyor..."
                                : "＋ Arkadaş Ekle"}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="feed">
                      <h3>📢 Gönderileri</h3>
                      {posts.filter((post) => post.user_id === viewedProfile.id)
                        .length === 0 ? (
                        <p>Bu kullanıcının henüz gönderisi bulunmuyor.</p>
                      ) : (
                        posts
                          .filter((post) => post.user_id === viewedProfile.id)
                          .map(renderPost)
                      )}
                    </div>
                  </>
                ) : (
                  <p>Profil bilgileri bulunamadı.</p>
                )}
              </div>
            )}
 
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
                      <div
                        className="dm-friend-row"
                        key={friend.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        {renderPersonAvatar(friend, 48)}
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
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        {renderPersonAvatar(selectedFriend, 46)}
                        <div>
                          <h3 style={{ margin: 0 }}>
                            💬 {selectedFriend.first_name} {selectedFriend.last_name}
                          </h3>
                          <small style={{ color: "#68746c" }}>
                            @{selectedFriend.username}
                          </small>
                        </div>
                      </div>
                      <div
                        style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                      >
                        <button
                          type="button"
                          className="dm-delete-box-btn"
                          onClick={() => deleteConversation(selectedFriend.id)}
                        >
                          🗑️ Kutuyu Sil
                        </button>
                        <button
                          type="button"
                          className={`dm-toggle-delete-btn ${
                            deleteMode ? "active" : ""
                          }`}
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
                              className={`dm-message-row ${
                                isMine ? "mine" : "theirs"
                              }`}
                            >
                              <div
                                className={`dm-bubble ${
                                  isMine ? "mine" : "theirs"
                                }`}
                              >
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
                                      onClick={() =>
                                        deleteMessageForEveryone(msg)
                                      }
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
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "12px",
                              minWidth: 0,
                            }}
                          >
                            {renderPersonAvatar(member, 48)}
                            <div className="member-result-meta">
                              <strong>
                                {member.first_name} {member.last_name}
                              </strong>
                              <p style={{ margin: "2px 0 0", color: "#68746c" }}>
                                @{member.username}
                              </p>
                            </div>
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
                          gap: "12px",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => openUserProfile(friend.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            minWidth: 0,
                            padding: 0,
                            border: "none",
                            background: "transparent",
                            color: "inherit",
                            textAlign: "left",
                            cursor: "pointer",
                          }}
                        >
                          {renderPersonAvatar(friend, 48)}
                          <div>
                            <strong>
                              {friend.first_name} {friend.last_name}
                            </strong>
                            <p style={{ margin: "2px 0 0" }}>@{friend.username}</p>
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
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFriend(friend.id)}
                          style={{
                            padding: "9px 16px",
                            borderRadius: "999px",
                            border: "1.5px solid #f0c2c2",
                            background: "#fff5f5",
                            color: "#b42318",
                            fontWeight: 600,
                            fontSize: "0.88rem",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                          }}
                        >
                          🗑️ Arkadaşı Sil
                        </button>
                      </div>
                    ))
                  )}
                </div>
 
                <div className="feed">
                  <h3>📩 Gelen Arkadaşlık İstekleri</h3>
                  {incomingProfiles.length === 0 ? (
                    <p>Bekleyen arkadaşlık isteğiniz yok.</p>
                  ) : (
                    incomingProfiles.map((person) => (
                      <div className="comment-item" key={person.id}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          {renderPersonAvatar(person, 48)}
                          <div>
                            <strong>
                              {person.first_name} {person.last_name}
                            </strong>
                            <p style={{ margin: "2px 0 0" }}>@{person.username}</p>
                          </div>
                        </div>
                        {renderFriendRequestActions(person.id)}
                      </div>
                    ))
                  )}
                </div>
 
                <div className="feed">
                  <h3>📨 Gönderdiğim İstekler</h3>
                  {friendships.filter(
                    (item) =>
                      item.requester_id === user.id && item.status === "pending"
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
 
            {activePage === "Bildirimler" && (
              <div className="friends-page">
                <div className="feed">
                  <h3>🔔 Bildirimler</h3>
                  <section style={{ marginBottom: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <h4 style={{ margin: 0 }}>📣 Hesap ve şikâyet bildirimleri</h4>
                      <button type="button" onClick={loadUserNotifications} disabled={notificationsLoading}>
                        {notificationsLoading ? "Yükleniyor..." : "Yenile"}
                      </button>
                    </div>
                    {notificationsError && <p style={{ color: "#a52b25" }}>{notificationsError}</p>}
                    {notificationsLoading && userNotifications.length === 0 ? <p>Bildirimler yükleniyor...</p> : null}
                    {!notificationsLoading && userNotifications.length === 0 && !notificationsError ? <p>Henüz hesabına ait bir bildirim yok.</p> : null}
                    <div style={{ display: "grid", gap: 9, marginTop: 10 }}>
                      {userNotifications.map((item) => (
                        <article key={item.id} style={{ border: item.is_read ? "1px solid #e2e8e4" : "1px solid #9dbda7", background: item.is_read ? "#fff" : "#f0f7f2", borderRadius: 12, padding: 13 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                            <strong>{item.title || "Bildirim"}</strong>
                            {!item.is_read && <span style={{ fontSize: 12, fontWeight: 700, color: "#286044" }}>Yeni</span>}
                          </div>
                          <p style={{ margin: "7px 0", whiteSpace: "pre-wrap" }}>{item.message}</p>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            <small style={{ color: "#68746c" }}>{item.created_at ? new Date(item.created_at).toLocaleString("tr-TR") : ""}</small>
                            {!item.is_read && <button type="button" onClick={() => markNotificationRead(item.id)}>Okundu olarak işaretle</button>}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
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
                      Arkadaşlık istekleri geldiğinde tarayıcından bildirim almak
                      için izin verebilirsin.
                    </p>
                    {notificationPermission === "granted" ? (
                      <p style={{ color: "green" }}>
                        ✅ Tarayıcı bildirimleri etkin.
                      </p>
                    ) : notificationPermission === "denied" ? (
                      <p>
                        Tarayıcı bildirimleri engellenmiş. Tarayıcı
                        ayarlarından izin vermen gerekiyor.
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
                      <div className="comment-item" key={person.id}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                          }}
                        >
                          {renderPersonAvatar(person, 48)}
                          <div>
                            <strong>
                              {person.first_name} {person.last_name}
                            </strong>
                            <p style={{ margin: "2px 0 0" }}>@{person.username}</p>
                          </div>
                        </div>
                        {renderFriendRequestActions(person.id)}
                      </div>
                    ))
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePage("Arkadaşlar")}
                    style={GO_FRIENDS_BTN_STYLE}
                  >
                    👥 Arkadaşlar Sayfasına Git
                  </button>
                </div>
              </div>
            )}
 
            {activePage !== "Akış" &&
              activePage !== "Yönetici Paneli" &&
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
                  <button type="button" onClick={() => setActivePage("Akış")}>
                    Ana Akışa Dön
                  </button>
                </div>
              )}
            {message && <p className="auth-message">{message}</p>}
          </main>
        </div>
 
        {mobileMenuOpen && (
          <button
            type="button"
            className="mobile-menu-backdrop"
            aria-label="Menüyü kapat"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <nav className="mobile-bottom-nav" aria-label="Hızlı gezinme">
          <button
            type="button"
            className={activePage === "Akış" && !mobileQuickPanel ? "active" : ""}
            onClick={() => {
              setMobileQuickPanel(null);
              setDockOpen(false);
              setMobileMenuOpen(false);
              if (activePage === "Akış") {
                window.location.reload();
              } else {
                setActivePage("Akış");
                navigateToPath("/akis");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            <span>🏠</span><small>Akış</small>
          </button>
          <button
            type="button"
            className={mobileQuickPanel === "friends" ? "active" : ""}
            onClick={() => {
              if (!user) {
                setMode("login");
                setMessage("Üye aramak için giriş yapın veya üye olun.");
                setShowAuthModal(true);
                return;
              }
              setMobileMenuOpen(false);
              setDockOpen(false);
              setMobileQuickPanel((panel) => panel === "friends" ? null : "friends");
              setSearchResults([]);
              setMemberSearch("");
            }}
          >
            <span>🔍</span><small>Arkadaş Ara</small>
          </button>
          <button
            type="button"
            aria-label="Mesajlar"
            aria-expanded={dockOpen}
            className={dockOpen ? "active" : ""}
            onClick={() => {
              if (!user) {
                setMode("login");
                setMessage("Mesajları kullanmak için giriş yapın veya üye olun.");
                setShowAuthModal(true);
                return;
              }
              setMobileQuickPanel(null);
              setMobileMenuOpen(false);
              setIncomingNotice("");
              setDockOpen((open) => !open);
              fetchUnreadCount();
            }}
          >
            <span>💬</span><small>Mesajlar{unreadCount > 0 ? ` · ${unreadCount > 99 ? "99+" : unreadCount}` : ""}</small>
          </button>
        </nav>

        {mobileQuickPanel === "friends" && user && (
          <>
            <button
              type="button"
              className="mobile-quick-backdrop"
              aria-label="Arkadaş aramayı kapat"
              onClick={() => setMobileQuickPanel(null)}
            />
            <section className="mobile-friend-search-sheet" aria-label="Üye ara">
              <div className="mobile-sheet-handle" />
              <div className="mobile-sheet-heading">
                <div><strong>🔍 Arkadaş Ara</strong><small>Topluluk üyelerini bul</small></div>
                <button type="button" onClick={() => setMobileQuickPanel(null)} aria-label="Kapat">✕</button>
              </div>
              <form className="mobile-friend-search-form" onSubmit={(e) => { e.preventDefault(); searchMembers(); }}>
                <input
                  type="search"
                  placeholder="Kullanıcı adı yaz..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                />
                <button type="submit" disabled={searchLoading || !memberSearch.trim()}>{searchLoading ? "..." : "Ara"}</button>
              </form>
              <div className="mobile-friend-search-results">
                {searchLoading && <p className="mobile-search-hint">Üyeler aranıyor...</p>}
                {!searchLoading && searchResults.length === 0 && <p className="mobile-search-hint">Aramak istediğin üyenin kullanıcı adını yaz.</p>}
                {searchResults.map((member) => {
                  const existing = friendships.find((item) =>
                    (item.requester_id === user.id && item.receiver_id === member.id) ||
                    (item.requester_id === member.id && item.receiver_id === user.id)
                  );
                  return (
                    <div className="mobile-search-member" key={member.id}>
                      {renderPersonAvatar(member, 42)}
                      <div className="mobile-search-member-meta">
                        <strong>{member.first_name} {member.last_name}</strong>
                        <small>@{member.username}</small>
                      </div>
                      <button
                        type="button"
                        onClick={() => sendFriendRequest(member.id)}
                        disabled={friendActionLoading || !!existing}
                      >
                        {existing ? (existing.status === "accepted" ? "Arkadaş" : "İstek gönderildi") : "➕ Ekle"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {user && renderBottomChatDock()}
        {!user && showAuthModal && (
          <div className="guest-auth-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowAuthModal(false); }}>
            <section className="guest-auth-modal" role="dialog" aria-modal="true" aria-label="Giriş yap veya üye ol">
              <button type="button" className="guest-auth-close" onClick={() => setShowAuthModal(false)} aria-label="Pencereyi kapat">✕</button>
              <div className="auth-card guest-auth-card">
                <div className="auth-icon">🐺</div>
                <h2>{mode === "login" ? "Hoş Geldiniz" : "Aramıza Katıl"}</h2>
                <p className="auth-description">{mode === "login" ? "Hesabınıza giriş yaparak topluluğumuza katılın." : "ÇEÇEN DASKÜP ailesine ücretsiz katılın."}</p>
                <form onSubmit={handleAuth} className="auth-form">
                  {mode === "register" && <>
                    <input type="text" placeholder="Adınız" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                    <input type="text" placeholder="Soyadınız" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                    <input type="text" placeholder="Kullanıcı adı (3-20 karakter)" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} minLength={3} maxLength={20} required />
                    <small>Kullanıcı adınız size özel olacaktır. İngilizce harf, rakam ve alt çizgi kullanabilirsiniz.</small>
                  </>}
                  <input type="email" placeholder="E-posta adresiniz" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <div className="password-field">
                    <input type={showPassword ? "text" : "password"} placeholder="Şifreniz (en az 6 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
                    <button type="button" onClick={() => setShowPassword((prev) => !prev)}>{showPassword ? "🙈" : "👁️"}</button>
                  </div>
                  {mode === "register" && <div className="password-field">
                    <input type={showConfirmPassword ? "text" : "password"} placeholder="Şifrenizi tekrar girin" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} required />
                    <button type="button" onClick={() => setShowConfirmPassword((prev) => !prev)}>{showConfirmPassword ? "🙈" : "👁️"}</button>
                  </div>}
                  <button type="submit" disabled={loading} className="auth-submit">{loading ? "İşleniyor..." : mode === "login" ? "GİRİŞ YAP" : "ÜYE OL"}</button>
                </form>
                {message && <p className="auth-message">{message}</p>}
                <div className="auth-switch">
                  {mode === "login" ? "Henüz üye değil misiniz?" : "Zaten hesabınız var mı?"}
                  <button type="button" onClick={() => { setMode((prev) => prev === "login" ? "register" : "login"); setMessage(""); setPassword(""); setConfirmPassword(""); }}>{mode === "login" ? "Ücretsiz Üye Ol" : "Giriş Yap"}</button>
                </div>
                {mode === "login" && <button type="button" className="forgot-password" onClick={handlePasswordReset}>Şifremi Unuttum</button>}
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }
 
  return (
    <div className="daskup-landing">
      <aside className="daskup-flag-rail" aria-label="Çeçenistan Bayrağı Şeridi">
        <div className="daskup-flag-stripes">
          <span className="flag-stripe-green-main" />
          <span className="flag-stripe-white-inner" />
          <span className="flag-stripe-red" />
          <span className="flag-stripe-white-outer" />
          <span className="flag-stripe-green-edge" />
        </div>
      </aside>
 
      <header className="daskup-topbar">
        <a
          href="#anasayfa"
          className="daskup-brand-left"
          onClick={(e) => {
            e.preventDefault();
            navigateToPath("/");
          }}
        >
          <img
            src="/cecen-logo.png.png"
            alt="ÇEÇEN DASKÜP Bozkurt Logosu"
            className="daskup-brand-logo"
            style={{ width: "116px", height: "116px" }}
          />
          <div className="daskup-brand-text">
            <p className="daskup-brand-subtitle">
              <span>Çeçen Kültürünü Merkezine Alan,</span>
              <span>Herkese Açık Topluluk Platformu</span>
            </p>
          </div>
        </a>
 
        <nav className="daskup-top-nav" aria-label="Ana Menü" style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "9px", width: "100%", padding: "12px 20px 8px", boxSizing: "border-box", alignItems: "stretch" }}>
          <a
            href="/koylerimiz"
            className="daskup-nav-item" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", minHeight: "48px", padding: "9px 8px", boxSizing: "border-box", border: "1px solid #7f1d2d", borderRadius: "12px", background: "#fff7f7", color: "#7f1d2d", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", textDecoration: "none", whiteSpace: "nowrap" }}
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/koylerimiz");
            }}
          >
            <span className="daskup-nav-icon">🏘️</span>
            <span>Köylerimiz</span>
          </a>
          <a
            href="/kulturumuz"
            className="daskup-nav-item" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", minHeight: "48px", padding: "9px 8px", boxSizing: "border-box", border: "1px solid #7f1d2d", borderRadius: "12px", background: "#fff7f7", color: "#7f1d2d", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", textDecoration: "none", whiteSpace: "nowrap" }}
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/kulturumuz");
            }}
          >
            <span className="daskup-nav-icon">🏛️</span>
            <span>Kültürümüz</span>
          </a>
          <a
            href="/hakkimizda"
            className="daskup-nav-item" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", minHeight: "48px", padding: "9px 8px", boxSizing: "border-box", border: "1px solid #7f1d2d", borderRadius: "12px", background: "#fff7f7", color: "#7f1d2d", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", textDecoration: "none", whiteSpace: "nowrap" }}
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/hakkimizda");
            }}
          >
            <span className="daskup-nav-icon">ℹ️</span>
            <span>Hakkımızda</span>
          </a>
          <a
            href="/iletisim"
            className="daskup-nav-item" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", minHeight: "48px", padding: "9px 8px", boxSizing: "border-box", border: "1px solid #7f1d2d", borderRadius: "12px", background: "#fff7f7", color: "#7f1d2d", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", textDecoration: "none", whiteSpace: "nowrap" }}
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/iletisim");
            }}
          >
            <span className="daskup-nav-icon">✉️</span>
            <span>İletişim</span>
          </a>
          <a
            href="/topluluk-kurallari"
            className="daskup-nav-item" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", minHeight: "48px", padding: "9px 8px", boxSizing: "border-box", border: "1px solid #7f1d2d", borderRadius: "12px", background: "#fff7f7", color: "#7f1d2d", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", textDecoration: "none", whiteSpace: "nowrap" }}
            onClick={(e) => { e.preventDefault(); navigateToPath("/topluluk-kurallari"); }}
          >
            <span className="daskup-nav-icon">📜</span>
            <span>Kurallar</span>
          </a>
          <a
            href="/sosyal-medya"
            className="daskup-nav-item" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", minHeight: "48px", padding: "9px 8px", boxSizing: "border-box", border: "1px solid #7f1d2d", borderRadius: "12px", background: "#fff7f7", color: "#7f1d2d", fontWeight: 800, fontSize: "0.88rem", textAlign: "center", textDecoration: "none", whiteSpace: "nowrap" }}
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/akis");
                      }}
          >
            <span className="daskup-nav-icon">🌐</span>
            <span>Sosyal Medya</span>
          </a>
        </nav>
      </header>
 
      {renderPublicModals()}
 
      <main id="anasayfa" className="daskup-main">
        <section
          className="daskup-hero"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(7, 29, 16, 0.35) 0%, rgba(7, 29, 16, 0.88) 100%), url("${HERO_BANNER}")`,
          }}
        >
          <div className="daskup-hero-grid">
            <div className="daskup-hero-copy">
              <h2 className="daskup-welcome-heading">
                ÇEÇEN DASKÜP'E HOŞGELDİNİZ
              </h2>
              <p className="daskup-hero-desc">
                Farklı kültürlerden insanlarla tanışın, paylaşımlarda bulunun,
                yeni dostluklar kurun ve arkadaşlarınızı ekleyin. Uçtan uca şifrelenmiş 
                özel mesajlaşma ile gizliliğinizi koruyarak güvenle iletişim kurun.
              </p>
              <strong>Farklı Kökler, Ortak Bir Gelecek!</strong>
              <p style={{ marginTop: "12px" }}>
                <a href="/topluluk-kurallari" onClick={(e) => { e.preventDefault(); navigateToPath("/topluluk-kurallari"); }} style={{ color: "#fff", textDecoration: "underline", fontWeight: 700 }}></a>
              </p>
            </div>
 
            <div className="daskup-landing-discovery-wrap" style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: "0" }}>
            <div className="daskup-landing-auth" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "16px", width: "100%", padding: "0 20px 16px", boxSizing: "border-box", flexWrap: "wrap" }}>
              <button type="button" onClick={() => navigateToPath("/giris-yap")} style={{ border: "2px solid #7f1d2d", background: "#7f1d2d", color: "#fff", borderRadius: 12, padding: "14px 34px", minWidth: 170, fontSize: "1.05rem", fontWeight: 800, cursor: "pointer", boxShadow: "0 5px 14px rgba(85,20,32,.22)" }}>Giriş Yap</button>
              <button type="button" onClick={() => navigateToPath("/uye-ol")} style={{ border: "2px solid #7f1d2d", background: "#7f1d2d", color: "#fff", borderRadius: 12, padding: "14px 34px", minWidth: 170, fontSize: "1.05rem", fontWeight: 900, cursor: "pointer", boxShadow: "0 5px 14px rgba(85,20,32,.18)" }}>Üye Ol</button>
            </div>
            <div className="daskup-landing-cta">
              <h3>ÇEÇEN DASKÜP'Ü KEŞFET</h3>
              <p>Paylaşımları görüntüle, herkese açık profilleri keşfet ve topluluğumuzla tanış.</p>
              <small>Paylaşım yapmak ve mesajlaşmak için üyelik girişi gerekir.</small>
            </div>
            </div>
          </div>
 
          <div className="daskup-photo-cards daskup-photo-cards--three">
            <div
              className="daskup-photo-card"
              style={{
                backgroundImage: `url("${encodeURI("/cecendansı.webp")}")`,
              }}
              aria-label="Çeçen halk dansı"
            />
            <div
              className="daskup-photo-card"
              style={{
                backgroundImage: `url("${encodeURI("/manzara.webp")}")`,
              }}
              aria-label="Kafkas dağları ve manzara"
            />
            <div
              className="daskup-photo-card"
              style={{
                backgroundImage: `url("${encodeURI("/seyhşamil.webp")}")`,
              }}
              aria-label="Şeyh Şamil, kurt ve Çeçen bayrağı"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
