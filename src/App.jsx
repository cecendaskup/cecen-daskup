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
    name: "AÄŸaÃ§lÄ±",
    province: "Adana",
    district: "Ceyhan",
    status: "confirmed",
    summary:
      "Adana'nÄ±n Ceyhan ilÃ§esine baÄŸlÄ± AÄŸaÃ§lÄ±, il merkezine 80 km ve Ceyhan ilÃ§e merkezine 35 km mesafede, Anavarza antik kenti ve kayalÄ±klarÄ±nÄ±n Ã§evresindeki bereketli Ã‡ukurova dÃ¼zlÃ¼ÄŸÃ¼nde yer alÄ±r. Eski adÄ± Anavarza veya Ã‡eÃ§en Anavarza olarak bilinen yerleÅŸimin Ã‡eÃ§en muhacirler tarafÄ±ndan kurulduÄŸu ve Cumhuriyet'in ilk yÄ±llarÄ±ndan itibaren AÄŸaÃ§lÄ± adÄ±nÄ± almadan Ã¶nce bÃ¶lgede 'Ã‡eÃ§en KÃ¶yÃ¼' olarak tanÄ±ndÄ±ÄŸÄ± aktarÄ±lmaktadÄ±r.\n\n19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±nda Kuzey Kafkasya'dan OsmanlÄ± topraklarÄ±na yÃ¶nelen bÃ¼yÃ¼k gÃ¶Ã§ dalgalarÄ± sÄ±rasÄ±nda Ã‡ukurova'ya iskÃ¢n edilen Ã‡eÃ§en aileler, burada tarÄ±m ve hayvancÄ±lÄ±ÄŸa dayalÄ± kalÄ±cÄ± bir kÃ¶y dÃ¼zeni oluÅŸturmuÅŸtur. Zaman iÃ§inde bÃ¼yÃ¼kÅŸehirlere verilen gÃ¶Ã§lere raÄŸmen yerleÅŸim, Ã‡eÃ§en gÃ¶Ã§ tarihinin Ã‡ukurova'daki en bilinen ve hafÄ±zalarda yer etmiÅŸ duraklarÄ±ndan biri olma Ã¶zelliÄŸini korumaktadÄ±r.",
    source:
      "T.C. Ceyhan KaymakamlÄ±ÄŸÄ±; Jineps Gazetesi ('VaynakhlarÄ±n OsmanlÄ±'ya sÃ¼rgÃ¼nÃ¼', 1 Haziran 2021); ilgili yerleÅŸim ve gÃ¶Ã§ kayÄ±tlarÄ±.",
  },
  {
    name: "Ã‡ardak",
    province: "KahramanmaraÅŸ",
    district: "GÃ¶ksun",
    status: "confirmed",
    summary:
      "KahramanmaraÅŸ'Ä±n GÃ¶ksun ilÃ§esine baÄŸlÄ± Ã‡ardak, il merkezine 110 km ve GÃ¶ksun ilÃ§e merkezine 30 km uzaklÄ±kta, BinboÄŸa ve Berit daÄŸlarÄ±nÄ±n eteklerindeki yayla kuÅŸaÄŸÄ±nda konumlanÄ±r. 1864 BÃ¼yÃ¼k Kafkas SÃ¼rgÃ¼nÃ¼ sonrasÄ±nda OsmanlÄ± Devleti tarafÄ±ndan GÃ¶ksun ovasÄ± ve Ã§evresine yerleÅŸtirilen Kuzey Kafkasya muhacirlerinin kurduÄŸu en Ã¶nemli merkezlerden biridir.\n\nÃ‡eÃ§en ve Ã‡erkes ailelerin bir arada iskÃ¢n edildiÄŸi yerleÅŸim, tarih boyunca GÃ¶ksun Ã§evresindeki Kafkas diasporasÄ±nÄ±n sosyal, kÃ¼ltÃ¼rel ve ticari buluÅŸma noktasÄ± iÅŸlevi gÃ¶rmÃ¼ÅŸtÃ¼r. Geleneksel mimarisi, mutfak kÃ¼ltÃ¼rÃ¼ ve kuÅŸaktan kuÅŸaÄŸa aktarÄ±lan sÃ¶zlÃ¼ tarih anlatÄ±larÄ±yla Ã‡ardak, bÃ¶lge tarihindeki yerini gÃ¼nÃ¼mÃ¼zde de sÃ¼rdÃ¼rmektedir.",
    source:
      "Kafkas-Ã‡eÃ§en KÃ¼ltÃ¼r DerneÄŸi ('Ã‡ardak YerleÅŸkesi' kayÄ±tlarÄ±); T.C. GÃ¶ksun KaymakamlÄ±ÄŸÄ±; ilgili yerel ve gÃ¶Ã§ kaynaklarÄ±.",
  },
  {
    name: "GÃ¼cÃ¼ksu",
    province: "KahramanmaraÅŸ",
    district: "GÃ¶ksun",
    status: "confirmed",
    summary:
      "KahramanmaraÅŸ'Ä±n GÃ¶ksun ilÃ§esine baÄŸlÄ± GÃ¼cÃ¼ksu, eski kayÄ±tlarda KÃ¼Ã§Ã¼ksu veya GÃ¼cÃ¼k adlarÄ±yla da anÄ±lan, GÃ¶ksun ovasÄ±nÄ±n tarÄ±ma elveriÅŸli kesimlerinde yer alan bir Kafkas muhacir yerleÅŸimidir. 19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±nda Kuzey Kafkasya'daki savaÅŸlar ve sÃ¼rgÃ¼nlerin ardÄ±ndan Anadolu'ya gelen Ã‡eÃ§en ailelerin iskÃ¢n edildiÄŸi kÃ¶yler arasÄ±nda yer alÄ±r.\n\nYerleÅŸimin kuruluÅŸundan itibaren tarÄ±m ve hayvancÄ±lÄ±k temel geÃ§im kaynaklarÄ±nÄ± oluÅŸturmuÅŸ; kÃ¶y halkÄ± GÃ¶ksun Ã§evresindeki diÄŸer Ã‡eÃ§en ve Ã‡erkes kÃ¶yleriyle gÃ¼Ã§lÃ¼ akrabalÄ±k ve dayanÄ±ÅŸma baÄŸlarÄ± kurmuÅŸtur. GÃ¼nÃ¼mÃ¼zde yerleÅŸik nÃ¼fusun bir kÄ±smÄ± ilÃ§e ve bÃ¼yÃ¼kÅŸehirlere gÃ¶Ã§ etmiÅŸ olsa da kÃ¶y, kÃ¶klÃ¼ gÃ¶Ã§ hafÄ±zasÄ±nÄ± yaÅŸatmaya devam etmektedir.",
    source:
      "T.C. GÃ¶ksun KaymakamlÄ±ÄŸÄ±; Kafkas-Ã‡eÃ§en KÃ¼ltÃ¼r DerneÄŸi; ilgili yerleÅŸim kayÄ±tlarÄ±.",
  },
  {
    name: "AltÄ±nyayla",
    province: "KahramanmaraÅŸ",
    district: "AndÄ±rÄ±n",
    status: "confirmed",
    summary:
      "KahramanmaraÅŸ'Ä±n AndÄ±rÄ±n ilÃ§esine baÄŸlÄ± AltÄ±nyayla, AndÄ±rÄ±n ilÃ§e merkezine yaklaÅŸÄ±k 28 km uzaklÄ±kta, daÄŸlar ve yaylalar arasÄ±nda yer alan kÃ¶klÃ¼ bir yerleÅŸimdir. SabahlarÄ± gÃ¶rÃ¼len sisten dolayÄ± yÃ¶rede 'Sisne' adÄ±yla bilinen yerleÅŸim, 1960 sonrasÄ±nda bir dÃ¶nem KocaÃ§ukur olarak anÄ±lmÄ±ÅŸ ve daha sonra AltÄ±nyayla adÄ±nÄ± almÄ±ÅŸtÄ±r; ilÃ§e merkeziyle KahramanmaraÅŸ il merkezi arasÄ±nda ise yaklaÅŸÄ±k 80 km'lik bir hat bulunur.\n\n19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±ndaki Kafkas gÃ¶Ã§leri sÃ¼recinde Ã‡eÃ§en ailelerin yerleÅŸtiÄŸi bu hat, engebeli ve merkezlere uzak coÄŸrafyasÄ± nedeniyle zaman iÃ§inde dÄ±ÅŸarÄ±ya gÃ¶Ã§ vermiÅŸtir. BugÃ¼n de AndÄ±rÄ±n'Ä±n yayla ve orman dokusu iÃ§indeki yerleÅŸim hafÄ±zasÄ±nÄ± ve gÃ¶Ã§ geÃ§miÅŸinin izlerini taÅŸÄ±maktadÄ±r.",
    source:
      "Jineps Gazetesi ('KahramanmaraÅŸ - TÃ¼rkiye Ã‡erkesleri 29. BÃ¶lÃ¼m'); T.C. AndÄ±rÄ±n KaymakamlÄ±ÄŸÄ±; yerel AltÄ±nyayla (Sisne) ve gÃ¶Ã§ kayÄ±tlarÄ±.",
  },
  {
    name: "AÅŸaÄŸÄ±borandere",
    province: "Kayseri",
    district: "PÄ±narbaÅŸÄ±",
    status: "confirmed",
    summary:
      "Kayseri'nin PÄ±narbaÅŸÄ± ilÃ§esine baÄŸlÄ± AÅŸaÄŸÄ±borandere, Kayseri il merkezine 105 km ve PÄ±narbaÅŸÄ± ilÃ§e merkezine 14 km mesafede, Uzunyayla platosunun batÄ± uzantÄ±sÄ±nda yer alÄ±r. 1864 sonrasÄ±nda Kuzey Kafkasya'dan gÃ¶Ã§ eden topluluklarÄ±n Uzunyayla ve PÄ±narbaÅŸÄ± Ã§evresine iskÃ¢n edilmesi sÃ¼recinde ÅŸekillenen yerleÅŸimlerdendir.\n\nUzunyayla'nÄ±n sert karasal iklimine ve bozkÄ±r coÄŸrafyasÄ±na uyum saÄŸlayan muhacir aileler, bÃ¶lgede tahÄ±l tarÄ±mÄ± ve Ã¶zellikle at ve bÃ¼yÃ¼kbaÅŸ hayvancÄ±lÄ±ÄŸÄ±yla Ã¶ne Ã§Ä±kan bir kÄ±rsal kÃ¼ltÃ¼r geliÅŸtirmiÅŸtir. AÅŸaÄŸÄ±borandere, PÄ±narbaÅŸÄ± Ã§evresindeki Kafkas yerleÅŸim dokusunun tarihÃ® izlerini taÅŸÄ±yan kÃ¶yler arasÄ±nda yer almaktadÄ±r.",
    source:
      "T.C. PÄ±narbaÅŸÄ± KaymakamlÄ±ÄŸÄ±; Kayseri Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼; Kafkas gÃ¶Ã§Ã¼ ve yerleÅŸim kayÄ±tlarÄ±.",
  },
  {
    name: "Ã‡Ã¶ÄŸÃ¼rlÃ¼ (ArÄ±nÃ§)",
    province: "MuÅŸ",
    district: "Merkez",
    status: "confirmed",
    summary:
      "MuÅŸ Merkez'e baÄŸlÄ± Ã‡Ã¶ÄŸÃ¼rlÃ¼, eski ve yerel adÄ±yla ArÄ±nÃ§ olarak bilinen, MuÅŸ ovasÄ±nÄ±n verimli tarÄ±m alanlarÄ± Ã¼zerinde kurulu tarihÃ® bir yerleÅŸimdir. 1859'da Åeyh Åamil'in esaretinin ardÄ±ndan ve 1864 BÃ¼yÃ¼k SÃ¼rgÃ¼nÃ¼ sonrasÄ±nda Kuzey Kafkasya'dan OsmanlÄ± topraklarÄ±na gÃ¶Ã§ eden Ã‡eÃ§en-Ä°nguÅŸ muhacirlerinin MuÅŸ yÃ¶resine iskÃ¢n edilen kollarÄ±ndan biri buraya yerleÅŸtirilmiÅŸtir.\n\nMuÅŸ ovasÄ±ndaki diÄŸer Kafkas muhacir kÃ¶yleriyle birlikte bÃ¶lgenin demografik ve kÃ¼ltÃ¼rel Ã§eÅŸitliliÄŸine katkÄ± sunan yerleÅŸimde, uzun yÄ±llar boyunca anadil, geleneksel misafirperverlik ve toplumsal dayanÄ±ÅŸma kurallarÄ± yaÅŸatÄ±lmÄ±ÅŸtÄ±r. YerleÅŸim, DoÄŸu Anadolu'daki Ã‡eÃ§en-Ä°nguÅŸ iskÃ¢n tarihinin en belirgin Ã¶rneklerinden biri olarak kayÄ±tlarda yer alÄ±r.",
    source:
      "DergiPark ('Kafkasya'dan MuÅŸ YÃ¶resine GÃ¶Ã§ler ve GÃ¶Ã§menlerin Ä°skÃ¢nÄ±'); T.C. MuÅŸ ValiliÄŸi; ilgili gÃ¶Ã§ kayÄ±tlarÄ±.",
  },
  {
    name: "Eski Åaskan (AydÄ±ngÃ¼n)",
    province: "MuÅŸ",
    district: "Merkez",
    status: "confirmed",
    summary:
      "MuÅŸ Merkez'e baÄŸlÄ± Eski Åaskan, resmÃ® kayÄ±tlarda AydÄ±ngÃ¼n adÄ±yla da geÃ§en ve MuÅŸ ovasÄ±nda yer alan kÃ¶klÃ¼ bir Kafkas muhacir kÃ¶yÃ¼dÃ¼r. 1864 sonrasÄ± bÃ¼yÃ¼k gÃ¶Ã§ dalgasÄ±nda Kuzey Kafkasya'dan ayrÄ±lan Ã‡eÃ§en-Ä°nguÅŸ topluluklarÄ± ile Ã¶zellikle Ä°nguÅŸlarÄ±n Galgay koluna mensup ailelerin iskÃ¢n edildiÄŸi yerleÅŸimlerden biridir.\n\nGÃ¶Ã§ sonrasÄ± ilk yÄ±llarda zorlu iklim ve salgÄ±n hastalÄ±k koÅŸullarÄ±na raÄŸmen ayakta kalmayÄ± baÅŸaran kÃ¶y halkÄ±, ovadaki tarÄ±m ve hayvancÄ±lÄ±k faaliyetleriyle yerleÅŸik dÃ¼zeni pekiÅŸtirmiÅŸtir. BÃ¶lgedeki diÄŸer Vaynakh yerleÅŸimleriyle sÄ±kÄ± akrabalÄ±k baÄŸlarÄ±na sahip olan kÃ¶y, tarihsel kimliÄŸini koruyan Ã¶nemli yerleÅŸimlerdendir.",
    source:
      "DergiPark ('Kafkasya'dan MuÅŸ YÃ¶resine GÃ¶Ã§ler ve GÃ¶Ã§menlerin Ä°skÃ¢nÄ±'); T.C. MuÅŸ ValiliÄŸi; ilgili gÃ¶Ã§ kayÄ±tlarÄ±.",
  },
  {
    name: "KÄ±yÄ±baÅŸÄ±",
    province: "MuÅŸ",
    district: "Merkez",
    status: "confirmed",
    summary:
      "MuÅŸ Merkez'e baÄŸlÄ± KÄ±yÄ±baÅŸÄ±, il merkezine yaklaÅŸÄ±k 40 km mesafede, Karasu ve Murat nehri havzasÄ±na yakÄ±n bir konumda yer alÄ±r. 19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±nda ve 20. yÃ¼zyÄ±l baÅŸÄ±ndaki gÃ¶Ã§ hareketleri kapsamÄ±nda Kuzey Kafkasya'dan gelen gÃ¶Ã§menlerin MuÅŸ yÃ¶resine iskÃ¢n edilmesiyle oluÅŸmuÅŸ yerleÅŸimler arasÄ±nda anÄ±lÄ±r.\n\nNehir boyu ve ova ekosisteminin sunduÄŸu tarÄ±m ve otlak imkÃ¢nlarÄ±, yerleÅŸimin ekonomik yapÄ±sÄ±nÄ± belirleyen temel unsurlar olmuÅŸtur. KÄ±yÄ±baÅŸÄ±, MuÅŸ Ã§evresindeki Kafkas gÃ¶Ã§menlerinin tarihÃ® yerleÅŸim hattÄ±nÄ±n bir parÃ§asÄ± olarak kaynaklarda yer almaktadÄ±r.",
    source:
      "T.C. MuÅŸ ValiliÄŸi; Jineps Gazetesi ('VaynakhlarÄ±n OsmanlÄ±'ya sÃ¼rgÃ¼nÃ¼', 1 Haziran 2021); ilgili yerleÅŸim kayÄ±tlarÄ±.",
  },
  {
    name: "TepekÃ¶y",
    province: "MuÅŸ",
    district: "Merkez",
    status: "confirmed",
    summary:
      "MuÅŸ Merkez'e baÄŸlÄ± TepekÃ¶y, MuÅŸ il merkezine 45 km ve Varto ilÃ§e merkezine 22 km mesafede, tarihÃ® MuÅŸ-Erzurum ulaÅŸÄ±m gÃ¼zergÃ¢hÄ± Ã¼zerinde konumlanÄ±r. 1860'lÄ± yÄ±llar ile 1877â€“1878 OsmanlÄ±-Rus SavaÅŸÄ± (93 Harbi) sonrasÄ±nda Kuzey Kafkasya'dan Anadolu'ya sÄ±ÄŸÄ±nan muhacirlerin iskÃ¢n edildiÄŸi stratejik noktalardan biridir.\n\nYol gÃ¼zergÃ¢hÄ± Ã¼zerindeki konumu sayesinde hem Varto hem de MuÅŸ merkezindeki yerleÅŸimlerle sÃ¼rekli etkileÅŸim iÃ§inde kalan kÃ¶y, Kafkas gÃ¶Ã§menlerinin bÃ¶lgedeki yerleÅŸme ve tutunma mÃ¼cadelesinin Ã¶nemli tanÄ±klarÄ±ndandÄ±r. GÃ¼nÃ¼mÃ¼zde de bÃ¶lgenin bilinen yerleÅŸimleri arasÄ±nda varlÄ±ÄŸÄ±nÄ± sÃ¼rdÃ¼rmektedir.",
    source:
      "T.C. MuÅŸ ValiliÄŸi; Jineps Gazetesi ('VaynakhlarÄ±n OsmanlÄ±'ya sÃ¼rgÃ¼nÃ¼', 1 Haziran 2021); ilgili yerleÅŸim kayÄ±tlarÄ±.",
  },
  {
    name: "UlusÄ±rt",
    province: "MuÅŸ",
    district: "Varto",
    status: "confirmed",
    summary:
      "MuÅŸ'un Varto ilÃ§esine baÄŸlÄ± UlusÄ±rt, il merkezine yaklaÅŸÄ±k 60 km uzaklÄ±ktaki Varto kazasÄ±nÄ±n daÄŸlÄ±k ve yaylalÄ±k kÄ±rsal kuÅŸaÄŸÄ±nda yer alÄ±r. 1864 Kafkas SÃ¼rgÃ¼nÃ¼ ve 1877â€“1878 OsmanlÄ±-Rus SavaÅŸÄ± sonrasÄ±nda OsmanlÄ± Devleti tarafÄ±ndan Varto Ã§evresine iskÃ¢n edilen Kafkas muhacirlerinin yerleÅŸim alanÄ± iÃ§inde kaydedilir.\n\nYÃ¼ksek rakÄ±mlÄ± coÄŸrafyasÄ± nedeniyle hayvancÄ±lÄ±k ve yaylacÄ±lÄ±k kÃ¼ltÃ¼rÃ¼nÃ¼n Ã¶n planda olduÄŸu yerleÅŸimde, gÃ¶Ã§men aileler zamanla bÃ¶lge ÅŸartlarÄ±na uygun bir yaÅŸam biÃ§imi inÅŸa etmiÅŸtir. UlusÄ±rt, Varto havzasÄ±ndaki Ã‡eÃ§en ve Kafkas iskÃ¢n kayÄ±tlarÄ±nda adÄ± geÃ§en yerleÅŸimlerden biridir.",
    source:
      "T.C. Varto KaymakamlÄ±ÄŸÄ±; T.C. MuÅŸ ValiliÄŸi; ilgili yerleÅŸim kayÄ±tlarÄ±.",
  },
  {
    name: "YukarÄ±hÃ¶yÃ¼k",
    province: "Sivas",
    district: "Kangal",
    status: "confirmed",
    summary:
      "Sivas'Ä±n Kangal ilÃ§esine baÄŸlÄ± YukarÄ±hÃ¶yÃ¼k, OsmanlÄ± arÅŸiv ve iskÃ¢n kayÄ±tlarÄ±nda 'Ã‡eÃ§en SÄ±Ã§anhÃ¶yÃ¼k' adÄ±yla da anÄ±lan tarihÃ® bir yerleÅŸimdir. 1856 KÄ±rÄ±m SavaÅŸÄ± sonrasÄ±nda baÅŸlayan ve 1860'lÄ± yÄ±llarda yoÄŸunlaÅŸan gÃ¶Ã§ dalgalarÄ± sÄ±rasÄ±nda Sivas vilayetine iskÃ¢n edilen ilk Ã‡eÃ§en topluluklarÄ±nÄ±n yerleÅŸtiÄŸi kÃ¶yler arasÄ±nda bulunur.\n\nKangal platosunun geniÅŸ bozkÄ±r arazileri Ã¼zerinde kurulan kÃ¶yde, muhacir aileler tarÄ±m ve kÃ¼Ã§Ã¼kbaÅŸ-bÃ¼yÃ¼kbaÅŸ hayvancÄ±lÄ±kla geÃ§imlerini saÄŸlamÄ±ÅŸtÄ±r. ArÅŸiv belgelerinde doÄŸrudan Ã‡eÃ§en iskÃ¢nÄ±yla kaydedilmiÅŸ olmasÄ±, YukarÄ±hÃ¶yÃ¼k'Ã¼ Sivas vilayeti gÃ¶Ã§ araÅŸtÄ±rmalarÄ± aÃ§Ä±sÄ±ndan Ã¶nemli bir Ã¶rnek haline getirmektedir.",
    source:
      "T.C. Kangal KaymakamlÄ±ÄŸÄ±; Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±').",
  },
  {
    name: "AlaÃ§ayÄ±r",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± AlaÃ§ayÄ±r, Sivas il merkezine 123 km ve ÅarkÄ±ÅŸla ilÃ§e merkezine 28 km mesafede yer alÄ±r. 1856 KÄ±rÄ±m SavaÅŸÄ± sonrasÄ± ve 1860'lÄ± yÄ±llardaki Kafkas gÃ¶Ã§leri sÃ¼recinde Sivas sancaÄŸÄ±na baÄŸlÄ± ÅarkÄ±ÅŸla kazasÄ±na iskÃ¢n edilen Ã‡eÃ§en kÃ¶yleri arasÄ±nda geÃ§mektedir.\n\nÅarkÄ±ÅŸla Ã§evresindeki diÄŸer Ã‡eÃ§en yerleÅŸimleriyle yakÄ±n coÄŸrafi ve sosyal baÄŸlar iÃ§inde geliÅŸen AlaÃ§ayÄ±r, 19. yÃ¼zyÄ±l ortalarÄ±ndan itibaren bÃ¶lgeye yerleÅŸen muhacirlerin oluÅŸturduÄŸu kÄ±rsal dokunun bir parÃ§asÄ± olmuÅŸtur. GÃ¼nÃ¼mÃ¼zde de ÅarkÄ±ÅŸla'nÄ±n tarihÃ® Ã‡eÃ§en iskÃ¢n kÃ¶yleri arasÄ±nda anÄ±lmaktadÄ±r.",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼.",
  },
  {
    name: "Baltalar",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± Baltalar, Sivas il merkezine 110 km ve ÅarkÄ±ÅŸla ilÃ§e merkezine 20 km uzaklÄ±kta konumlanÄ±r. 19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±nda Kuzey Kafkasya'dan OsmanlÄ± topraklarÄ±na gÃ¶Ã§ eden Ã‡eÃ§en ailelerin ÅarkÄ±ÅŸla Ã§evresine yerleÅŸtirilmesiyle oluÅŸan iskÃ¢n kuÅŸaÄŸÄ± iÃ§inde yer alÄ±r.\n\nTarÄ±m ve hayvancÄ±lÄ±ÄŸa dayalÄ± kÃ¶y ekonomisi etrafÄ±nda ÅŸekillenen Baltalar, civardaki komÅŸu Ã‡eÃ§en kÃ¶yleriyle birlikte ortak dil, dÃ¼ÄŸÃ¼n ve dayanÄ±ÅŸma geleneklerini uzun yÄ±llar boyunca sÃ¼rdÃ¼rmÃ¼ÅŸtÃ¼r. YerleÅŸim, Sivas vilayeti Ã‡eÃ§en iskÃ¢n listelerinde yer alan kÃ¶klÃ¼ kÃ¶ylerden biridir.",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼.",
  },
  {
    name: "Bozkurt",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± Bozkurt kÃ¶yÃ¼, KÄ±zÄ±lÄ±rmak kenarÄ±nda, yaklaÅŸÄ±k 1.276 metre rakÄ±mda ve ilÃ§e merkezine yaklaÅŸÄ±k 18 km, il merkezine ise 109 km mesafede yer alan bir Ã‡eÃ§en yerleÅŸimidir. KÄ±rÄ±m SavaÅŸÄ± sonrasÄ±nda ve 1860'lÄ± yÄ±llardaki Kafkas gÃ¶Ã§leri sÃ¼recinde Sivas vilayeti ve Ã§evresine iskÃ¢n edilen Ã‡eÃ§en topluluklarÄ±nÄ±n yerleÅŸim hafÄ±zasÄ±nÄ± taÅŸÄ±r; kÃ¶y mezarlÄ±ÄŸÄ±ndaki 1872 tarihli en eski taÅŸlar bu dÃ¶neme yakÄ±n bir yerleÅŸime iÅŸaret ederken kÃ¶yÃ¼n 1907'den beri Bozkurt adÄ±yla anÄ±ldÄ±ÄŸÄ± aktarÄ±lÄ±r. Yerel anlatÄ±larda yerleÅŸimin Ã¶nceden 'KaldÄ±rak' adÄ±yla bilindiÄŸi, zamanla arazi ve otlaklarÄ±n Ã‡eÃ§en ailelerin eline geÃ§mesiyle kÃ¶yÃ¼n bugÃ¼nkÃ¼ adÄ±nÄ± aldÄ±ÄŸÄ± ifade edilir. GeÃ§miÅŸte AkÃ§akÄ±ÅŸla bucaÄŸÄ±yla da iliÅŸkilendirilen yerleÅŸimde, 1965'te 517 olan nÃ¼fus bÃ¼yÃ¼kÅŸehirlere verilen gÃ¶Ã§lerle 2000'de 211'e, 2021'de ise 79'a gerilemiÅŸ; yerleÅŸik nÃ¼fus azalmakla birlikte yaz aylarÄ±nda hareketlilik sÃ¼rmektedir.\n\nKaynakÃ§a: T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); Jineps Gazetesi ('VaynakhlarÄ±n OsmanlÄ±'ya sÃ¼rgÃ¼nÃ¼', 1 Haziran 2021); Deniz Karakurt ('Bozkurt KÃ¶yÃ¼nÃ¼n KuruluÅŸu' yerel derlemesi).",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); Jineps Gazetesi ('VaynakhlarÄ±n OsmanlÄ±'ya sÃ¼rgÃ¼nÃ¼', 1 Haziran 2021); Deniz Karakurt ('Bozkurt KÃ¶yÃ¼nÃ¼n KuruluÅŸu' yerel derlemesi).",
  },
  {
    name: "Canabdal",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± Canabdal, Sivas il merkezine yaklaÅŸÄ±k 125â€“133 km ve ÅarkÄ±ÅŸla ilÃ§e merkezine 42 km mesafede, ilÃ§enin kÄ±rsal kesiminde yer alÄ±r. 1856 sonrasÄ± ve 1860'lÄ± yÄ±llardaki Kafkas gÃ¶Ã§leri sÄ±rasÄ±nda Sivas vilayetine iskÃ¢n edilen Ã‡eÃ§en yerleÅŸimleri arasÄ±nda kaydedilmiÅŸtir.\n\nYerleÅŸim, ÅarkÄ±ÅŸla yÃ¶resinin tarihÃ® ve kÃ¼ltÃ¼rel coÄŸrafyasÄ±nda hem gÃ¶Ã§men iskÃ¢nÄ± hem de Ã§evresindeki yerel ziyaret yerleri ve sÃ¶zlÃ¼ tarih anlatÄ±larÄ±yla dikkat Ã§eker. Uzak mesafesine raÄŸmen bÃ¶lgedeki diÄŸer Ã‡eÃ§en kÃ¶yleriyle tarihsel baÄŸÄ±nÄ± koruyan yerleÅŸimlerden biridir.",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); DergiPark ('ÅarkÄ±ÅŸla YÃ¶resinde Ziyaret Yerleri').",
  },
  {
    name: "Ä°lyashacÄ±",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± Ä°lyashacÄ±, Sivas il merkezine 118 km ve ÅarkÄ±ÅŸla ilÃ§e merkezine 24 km uzaklÄ±kta bulunur. 19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±nda Kuzey Kafkasya'dan OsmanlÄ± Devleti'ne sÄ±ÄŸÄ±nan Ã‡eÃ§en muhacirlerin ÅarkÄ±ÅŸla kazasÄ±na baÄŸlÄ± kÃ¶ylere yerleÅŸtirilmesi sÃ¼recinde iskÃ¢n alanlarÄ±ndan biri olmuÅŸtur.\n\nKÄ±zÄ±lÄ±rmak havzasÄ±nÄ±n kÄ±rsal dokusu iÃ§inde yer alan kÃ¶yde, gÃ¶Ã§ sonrasÄ± dÃ¶nemde tarÄ±m ve hayvancÄ±lÄ±ÄŸa dayalÄ± yerleÅŸik hayat kurulmuÅŸtur. Ä°lyashacÄ±, Sivas ve ÅarkÄ±ÅŸla yÃ¶resindeki Ã‡eÃ§en gÃ¶Ã§ tarihini belgeleyen akademik Ã§alÄ±ÅŸmalarda yer alan yerleÅŸimler arasÄ±ndadÄ±r.",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼.",
  },
  {
    name: "KazancÄ±k",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± KazancÄ±k, ÅarkÄ±ÅŸla ilÃ§e merkezine yaklaÅŸÄ±k 18 km, Sivas il merkezine ise yaklaÅŸÄ±k 109â€“110 km mesafede yer alÄ±r. KÄ±rÄ±m SavaÅŸÄ± sonrasÄ±nda ve 1860'lÄ± yÄ±llarda Sivas vilayetine yapÄ±lan Ã‡eÃ§en iskÃ¢nÄ± kayÄ±tlarÄ±nda adÄ± geÃ§en yerleÅŸimlerden biridir.\n\nÅarkÄ±ÅŸla'daki diÄŸer Ã‡eÃ§en kÃ¶ylerine yakÄ±n konumu sayesinde sosyal ve kÃ¼ltÃ¼rel etkileÅŸimini canlÄ± tutan KazancÄ±k, hem gÃ¶Ã§ tarihi hem de yÃ¶resel kÃ¼ltÃ¼r hafÄ±zasÄ± bakÄ±mÄ±ndan bÃ¶lge araÅŸtÄ±rmalarÄ±nda yer bulmaktadÄ±r. Zaman iÃ§inde bÃ¼yÃ¼kÅŸehirlere verilen gÃ¶Ã§lere raÄŸmen kÃ¶yÃ¼n tarihsel kimliÄŸi korunmaktadÄ±r.",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±').",
  },
  {
    name: "DemirkÃ¶prÃ¼ (KÄ±zÄ±ldon)",
    province: "Sivas",
    district: "ÅarkÄ±ÅŸla",
    status: "confirmed",
    summary:
      "Sivas'Ä±n ÅarkÄ±ÅŸla ilÃ§esine baÄŸlÄ± DemirkÃ¶prÃ¼, eski ve tarihÃ® kaynaklarda geÃ§en adÄ±yla KÄ±zÄ±ldon olarak bilinen yerleÅŸimdir. 19. yÃ¼zyÄ±lÄ±n ikinci yarÄ±sÄ±ndaki Kafkas gÃ¶Ã§leri kapsamÄ±nda Sivas vilayeti ve ÅarkÄ±ÅŸla Ã§evresine iskÃ¢n edilen Ã‡eÃ§en topluluklarÄ±nÄ±n yerleÅŸim noktalarÄ± arasÄ±nda yer alÄ±r.\n\nKÄ±zÄ±lÄ±rmak havzasÄ±nÄ±n su ve mera imkÃ¢nlarÄ±ndan yararlanan kÃ¶y, ÅarkÄ±ÅŸla'daki diÄŸer Ã‡eÃ§en yerleÅŸimleriyle aynÄ± gÃ¶Ã§ dalgasÄ±nÄ±n ve iskÃ¢n politikasÄ±nÄ±n Ã¼rÃ¼nÃ¼ olarak ÅŸekillenmiÅŸtir. Eski adÄ± KÄ±zÄ±ldon ile arÅŸiv ve gÃ¶Ã§ literatÃ¼rÃ¼nde sÄ±kÃ§a anÄ±lan kÃ¶klÃ¼ yerleÅŸimlerdendir.",
    source:
      "T.C. ÅarkÄ±ÅŸla KaymakamlÄ±ÄŸÄ±; JOMISS ('Ã‡eÃ§enlerin KÄ±rÄ±m SavaÅŸÄ± SonrasÄ± Sivas Vilayetine GÃ¶Ã§ ve Ä°skÃ¢nlarÄ±'); Sivas Ä°l KÃ¼ltÃ¼r ve Turizm MÃ¼dÃ¼rlÃ¼ÄŸÃ¼.",
  },
  {
    name: "Ã‡Ä±nardere",
    province: "Ã‡anakkale",
    district: "Biga",
    status: "confirmed",
    summary:
      "Ã‡anakkale'nin Biga ilÃ§esine baÄŸlÄ± Ã‡Ä±nardere, Ã‡anakkale il merkezine 74 km ve Biga ilÃ§e merkezine 19 km mesafede, Biga'nÄ±n ormanlÄ±k ve engebeli iÃ§ kesimlerinde yer alÄ±r. 1864 BÃ¼yÃ¼k Kafkas SÃ¼rgÃ¼nÃ¼ ve 1877â€“1878 OsmanlÄ±-Rus SavaÅŸÄ± sonrasÄ±nda GÃ¼ney Marmara'ya yÃ¶nlendirilen Kuzey Kafkasya muhacirlerinin Biga Ã§evresinde kurduÄŸu ve iskÃ¢n edildiÄŸi kÃ¶yler arasÄ±ndadÄ±r.\n\nKafkasya'nÄ±n ormanlÄ±k ve daÄŸlÄ±k coÄŸrafyasÄ±nÄ± andÄ±ran doÄŸasÄ±yla muhacir ailelerin benimsediÄŸi yerleÅŸimde, Ã‡eÃ§en ve diÄŸer Kafkas muhacir aileler tarÄ±m, hayvancÄ±lÄ±k ve ormancÄ±lÄ±kla geÃ§imlerini saÄŸlamÄ±ÅŸtÄ±r. Ã‡Ä±nardere, Marmara bÃ¶lgesindeki Ã‡eÃ§en iskÃ¢n izlerini taÅŸÄ±yan en Ã¶nemli yerleÅŸimlerden biridir.",
    source:
      "T.C. Biga KaymakamlÄ±ÄŸÄ±; Ã‡Ä±nardere KÃ¶yÃ¼ kuruluÅŸ kayÄ±tlarÄ±; yerel tarih yayÄ±nlarÄ±.",
  },
];
 
const CULTURE_ITEMS = [
  {
    name: "Geleneksel KÄ±yafetler",
    description: "Ã‡eÃ§en kÃ¼ltÃ¼rÃ¼nÃ¼n geleneksel giyim mirasÄ±.",
    image: "/gelenekselkÄ±yafet.png",
    summary:
      "Ã‡eÃ§enlerin geleneksel kÄ±yafetleri, tarih boyunca ÅŸekillenen maddi kÃ¼ltÃ¼rÃ¼n Ã¶nemli parÃ§alarÄ±ndan biridir. GÃ¼nlÃ¼k yaÅŸamda, Ã¶zel gÃ¼nlerde ve tÃ¶renlerde kullanÄ±lan kÄ±yafetler; yaÅŸanÄ±lan coÄŸrafyanÄ±n ÅŸartlarÄ±nÄ±, toplumsal yaÅŸamÄ± ve estetik anlayÄ±ÅŸÄ± yansÄ±tÄ±r.\n\nErkek kÄ±yafetlerinde Ã§erkeska, beÅŸmet, papakha, gazÄ±rlar ve burka Ã¶ne Ã§Ä±kan unsurlar arasÄ±ndadÄ±r. KadÄ±n kÄ±yafetlerinde ise uzun elbiseler, zarif iÅŸlemeler, kemerler ve baÅŸ Ã¶rtÃ¼leri dikkat Ã§eker.\n\nGeleneksel kÄ±yafetler yalnÄ±zca giyim ihtiyacÄ±nÄ± karÅŸÄ±lamamÄ±ÅŸ, aynÄ± zamanda geÃ§miÅŸin yaÅŸam biÃ§imini ve el sanatlarÄ±nÄ± gÃ¼nÃ¼mÃ¼ze taÅŸÄ±yan kÃ¼ltÃ¼rel deÄŸerler olmuÅŸtur. GÃ¼nÃ¼mÃ¼zde bu kÄ±yafetler Ã¶zellikle kÃ¼ltÃ¼rel etkinliklerde, dÃ¼ÄŸÃ¼nlerde ve geleneksel gÃ¶sterilerde yaÅŸatÄ±lmaktadÄ±r.",
    source:
      "Cecenistan.com ('Ã‡eÃ§en geleneksel kÄ±yafetleri ve papakha'); Kuzey Kafkasya giyim kÃ¼ltÃ¼rÃ¼ ve maddi kÃ¼ltÃ¼r kayÄ±tlarÄ±; ilgili kÃ¼ltÃ¼rel kaynaklar.",
  },
  {
    name: "DÃ¼ÄŸÃ¼nler ve Danslar",
    description: "Geleneksel dÃ¼ÄŸÃ¼nlerimiz ve danslarÄ±mÄ±z.",
    image: "/dÃ¼ÄŸÃ¼nvedans.jpeg",
    summary:
      "Ã‡eÃ§en kÃ¼ltÃ¼rÃ¼nde dÃ¼ÄŸÃ¼nler, ailelerin ve toplumun bir araya geldiÄŸi Ã¶nemli sosyal buluÅŸmalardÄ±r. Geleneksel Ã‡eÃ§en dÃ¼ÄŸÃ¼nÃ¼ ve ÅŸenlik geleneÄŸi lovzar (ve ceug ile birlikte) olarak anÄ±lÄ±r; dÃ¼ÄŸÃ¼nler ve ÅŸenlikler mÃ¼zik, dans ve topluluk buluÅŸmalarÄ±yla ÅŸekillenir.\n\nÃ‡eÃ§en halk danslarÄ±, kÃ¼ltÃ¼rel mirasÄ±mÄ±zÄ±n Ã¶nemli unsurlarÄ±ndan biridir. KadÄ±n ve erkek dansÃ§Ä±larÄ±n kendilerine Ã¶zgÃ¼ hareketleri, duruÅŸlarÄ± ve dans adabÄ± bulunur. Geleneksel danslarda zarafet, Ã¶lÃ§Ã¼lÃ¼lÃ¼k ve karÅŸÄ±lÄ±klÄ± saygÄ± Ã¶n plandadÄ±r.\n\nMÃ¼zik ve dans, geÃ§miÅŸten gÃ¼nÃ¼mÃ¼ze Ã‡eÃ§en toplumunun ortak hafÄ±zasÄ±nÄ± ve kÃ¼ltÃ¼rel kimliÄŸini yansÄ±tmaya devam etmektedir. DÃ¼ÄŸÃ¼nlerde ve kÃ¼ltÃ¼rel etkinliklerde yaÅŸatÄ±lan bu gelenekler, kuÅŸaklar arasÄ±ndaki kÃ¼ltÃ¼rel baÄŸÄ±n korunmasÄ±na katkÄ± saÄŸlamaktadÄ±r.",
    source:
      "Kafkas-Ã‡eÃ§en KÃ¼ltÃ¼r DerneÄŸi etkinlik ve kÃ¼ltÃ¼r kayÄ±tlarÄ±; GZT ('Ã‡eÃ§enlerin Tarihi, KÃ¼ltÃ¼rÃ¼ ve Gelenekleri'); ilgili kÃ¼ltÃ¼rel ve folklor kayÄ±tlarÄ±.",
  },
  {
    name: "Tarihimiz",
    description: "GeÃ§miÅŸimizden gÃ¼nÃ¼mÃ¼ze uzanan ortak hafÄ±zamÄ±z.",
    image: "/grozny.jpg",
    summary:
      "Ã‡eÃ§enlerin tarihi, Kuzey Kafkasya'nÄ±n tarihÃ® coÄŸrafyasÄ± ve burada yÃ¼zyÄ±llar boyunca ÅŸekillenen toplumsal yaÅŸamla iÃ§ iÃ§edir. Kendilerini NohÃ§i olarak adlandÄ±ran Ã‡eÃ§enler, dilleri, gelenekleri ve kÃ¼ltÃ¼rel deÄŸerleriyle Kafkasya'nÄ±n kÃ¶klÃ¼ halklarÄ±ndan biridir.\n\n18 ve 19. yÃ¼zyÄ±llarda Rus Ä°mparatorluÄŸu'nun Kafkasya'daki geniÅŸlemesi, bÃ¶lgede uzun sÃ¼re devam eden savaÅŸlara ve bÃ¼yÃ¼k toplumsal deÄŸiÅŸimlere neden olmuÅŸtur. Bu sÃ¼reÃ§te Ã§ok sayÄ±da Ã‡eÃ§en, yurtlarÄ±nÄ± terk etmek zorunda kalmÄ±ÅŸ; 1860'lÄ± yÄ±llardan itibaren OsmanlÄ± topraklarÄ±na gÃ¶Ã§ eden Ã‡eÃ§en topluluklarÄ± Anadolu'nun farklÄ± bÃ¶lgelerine yerleÅŸtirilmiÅŸtir.\n\nÃ‡eÃ§en tarihinin en acÄ± olaylarÄ±ndan biri, 23 Åubat 1944 tarihinde Stalin yÃ¶netimi tarafÄ±ndan gerÃ§ekleÅŸtirilen sÃ¼rgÃ¼ndÃ¼r. Ã‡eÃ§en ve Ä°nguÅŸ halklarÄ± toplu olarak Orta Asya ve Sibirya'ya gÃ¶nderilmiÅŸ, Ã§ok sayÄ±da insan sÃ¼rgÃ¼n koÅŸullarÄ±nda hayatÄ±nÄ± kaybetmiÅŸtir. 1956 yÄ±lÄ±nda geri dÃ¶nÃ¼ÅŸe izin verilmiÅŸ, 1957 yÄ±lÄ±nda Ã‡eÃ§en-Ä°nguÅŸ Ã–zerk Cumhuriyeti yeniden kurulmuÅŸtur.\n\nYaÅŸanan gÃ¶Ã§ler, sÃ¼rgÃ¼nler ve savaÅŸlar Ã‡eÃ§en toplumunun tarihini derinden etkilemiÅŸtir. Buna raÄŸmen dil, aile baÄŸlarÄ±, gelenekler ve kÃ¼ltÃ¼rel deÄŸerler kuÅŸaktan kuÅŸaÄŸa aktarÄ±lmaya devam etmiÅŸtir. Ã‡EÃ‡EN DASKÃœP olarak amacÄ±mÄ±z, bu ortak tarihi unutmamak, geÃ§miÅŸimizi doÄŸru kaynaklarla belgelemek ve gelecek nesillere aktarmaktÄ±r.",
    source:
      "Kuzey Kafkasya gÃ¶Ã§ ve sÃ¼rgÃ¼n tarihi kayÄ±tlarÄ±; Ã‡eÃ§en-Ä°nguÅŸ Ã–zerk Cumhuriyeti tarih kayÄ±tlarÄ±; ilgili tarih ve araÅŸtÄ±rma kaynaklarÄ±.",
  },
  {
    name: "Yemek KÃ¼ltÃ¼rÃ¼mÃ¼z",
    description: "Geleneksel mutfaÄŸÄ±mÄ±z ve yÃ¶resel lezzetlerimiz.",
    image: "/gÄ±lnÄ±s.jpg",
    summary:
      "Ã‡eÃ§en mutfaÄŸÄ±, Kuzey Kafkasya'nÄ±n coÄŸrafi koÅŸullarÄ± ve tarihÃ® yaÅŸam biÃ§imi iÃ§inde ÅŸekillenmiÅŸ kÃ¶klÃ¼ bir yemek kÃ¼ltÃ¼rÃ¼ne sahiptir. Et, buÄŸday ve mÄ±sÄ±r unu, sÃ¼t Ã¼rÃ¼nleri, sebzeler ve Ã§eÅŸitli doÄŸal Ã¼rÃ¼nler geleneksel mutfaÄŸÄ±n temel bileÅŸenlerini oluÅŸturur.\n\nJijig galnÄ±ÅŸ (yÃ¶relere ve kaynaklara gÃ¶re galnÄ±ÅŸ, gÄ±lnÄ±ÅŸ veya gÄ±rnÄ±ÅŸ gibi biÃ§imlerle de anÄ±lÄ±r), Ã‡eÃ§en mutfaÄŸÄ±nÄ±n en bilinen yemeklerinden biridir. Et, hamur ve sarÄ±msaklÄ± sosla hazÄ±rlanan bu yemek, geleneksel sofralarÄ±n Ã¶nemli lezzetleri arasÄ±nda yer alÄ±r. MÄ±sÄ±r unundan yapÄ±lan siskal (sÄ±skÄ±l) ile Ã§epalgaÅŸ gibi geleneksel hamur ve ekmek Ã§eÅŸitleri de mutfak kÃ¼ltÃ¼rÃ¼nÃ¼n Ã¶ne Ã§Ä±kan unsurlarÄ±ndandÄ±r.\n\nÃ‡eÃ§en yemek kÃ¼ltÃ¼rÃ¼nÃ¼n Ã¶nemli Ã¶zelliklerinden biri de misafire verilen deÄŸerdir. Sofra, yalnÄ±zca yemek yenilen bir yer deÄŸil; ailelerin, akrabalarÄ±n ve misafirlerin bir araya geldiÄŸi, paylaÅŸÄ±mÄ±n ve dayanÄ±ÅŸmanÄ±n yaÅŸatÄ±ldÄ±ÄŸÄ± bir buluÅŸma alanÄ±dÄ±r.\n\nGeÃ§miÅŸten gÃ¼nÃ¼mÃ¼ze aktarÄ±lan yemek tarifleri, hazÄ±rlanÄ±ÅŸ biÃ§imleri ve sofra gelenekleri Ã‡eÃ§en kÃ¼ltÃ¼rel mirasÄ±nÄ±n Ã¶nemli parÃ§alarÄ±dÄ±r. Bu deÄŸerlerin korunmasÄ± ve gelecek nesillere aktarÄ±lmasÄ±, kÃ¼ltÃ¼rel kimliÄŸimizin yaÅŸatÄ±lmasÄ± aÃ§Ä±sÄ±ndan Ã¶nem taÅŸÄ±maktadÄ±r.",
    source:
      "TÃ¼rkiye Turizm Ansiklopedisi ('GalnÄ±ÅŸ / GÄ±lnÄ±ÅŸ' kayÄ±tlarÄ±); Ã‡eÃ§enistan ve Kafkas mutfak kÃ¼ltÃ¼rÃ¼ kayÄ±tlarÄ±; ilgili yerel ve kÃ¼ltÃ¼rel kaynaklar.",
  },
];
 
const MENU_ITEMS = [
  { icon: "ğŸ ", name: "AkÄ±ÅŸ" },
  { icon: "ğŸ‘¤", name: "Profilim" },
  { icon: "ğŸ‘¥", name: "ArkadaÅŸlar" },
  { icon: "ğŸ“·", name: "FotoÄŸraflar" },
  { icon: "ğŸ’¬", name: "Mesajlar" },
  { icon: "ğŸ””", name: "Bildirimler" },
  { icon: "ğŸ˜ï¸", name: "KÃ¶ylerimiz" },
  { icon: "â„¹ï¸", name: "HakkÄ±mÄ±zda" },
  { icon: "â¤ï¸", name: "KÃ¼ltÃ¼rÃ¼mÃ¼z" },
  { icon: "ğŸ–¼ï¸", name: "FotoÄŸraf Galerisi" },
  { icon: "ğŸ“¢", name: "Duyurular" },
  { icon: "ğŸ¤", name: "TopluluÄŸumuz" },
  { icon: "ğŸ“œ", name: "Kurallar" },
];

const SOCIAL_ROUTE_PAGES = {
  akis: "AkÄ±ÅŸ",
  arkadaslar: "ArkadaÅŸlar",
  mesajlar: "Mesajlar",
  bildirimler: "Bildirimler",
  "yonetici-paneli": "YÃ¶netici Paneli",
};

const RESERVED_ROOT_PATHS = new Set([
  "akis",
  "arkadaslar",
  "mesajlar",
  "bildirimler",
  "ayarlar",
  "yonetici-paneli",
  "giris-yap",
  "uye-ol",
  "profilim",
  "koylerimiz",
  "kulturumuz",
  "hakkimizda",
  "iletisim",
  "topluluk-kurallari",
  "sosyalmedia",
]);

function getMenuRoutePath(menuName, currentUsername = "") {
  switch (menuName) {
    case "AkÄ±ÅŸ":
      return "/akis";
    case "Profilim":
      return currentUsername
        ? `/${encodeURIComponent(currentUsername)}`
        : "/profilim";
    case "ArkadaÅŸlar":
      return "/arkadaslar";
    case "Mesajlar":
      return "/mesajlar";
    case "Bildirimler":
      return "/bildirimler";
    case "Ayarlar":
      return "/ayarlar";
    case "YÃ¶netici Paneli":
      return "/yonetici-paneli";
    default:
      return null;
  }
}
 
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
    .replaceAll("Ä±", "i")
    .replaceAll("ÄŸ", "g")
    .replaceAll("Ã¼", "u")
    .replaceAll("ÅŸ", "s")
    .replaceAll("Ã¶", "o")
    .replaceAll("Ã§", "c")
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
  const [reportReason, setReportReason] = useState("TerÃ¶r / Åiddet");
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
  const [activePage, setActivePage] = useState("AkÄ±ÅŸ");
  const [activeVillageModal, setActiveVillageModal] = useState(null);
  const [activeCultureModal, setActiveCultureModal] = useState(null);
 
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

    if (normalized === "/akis" || normalized === "/sosyalmedia" || normalized === "/sosyalmedia/akis") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setActivePage("AkÄ±ÅŸ");
      return "/akis";
    }

    if (normalized === "/arkadaslar" || normalized === "/sosyalmedia/arkadaslar") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setActivePage("ArkadaÅŸlar");
      return "/arkadaslar";
    }

    if (normalized === "/mesajlar" || normalized === "/sosyalmedia/mesajlar") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setActivePage("Mesajlar");
      return "/mesajlar";
    }

    if (normalized === "/bildirimler" || normalized === "/sosyalmedia/bildirimler") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setActivePage("Bildirimler");
      return "/bildirimler";
    }

    if (normalized === "/ayarlar") {
      setShowSocialMedia(true);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setSettingsTab("Hesap");
      setSettingsDrawerOpen(true);
      return "/ayarlar";
    }

    if (normalized === "/yonetici-paneli") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setActivePage("YÃ¶netici Paneli");
      return "/yonetici-paneli";
    }

    if (normalized === "/giris-yap") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setMode("login");
      setMessage("");
      setShowAuthModal(true);
      return "/giris-yap";
    }

    if (normalized === "/uye-ol") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setMode("register");
      setMessage("");
      setShowAuthModal(true);
      return "/uye-ol";
    }

    if (normalized === "/profilim" || normalized === "/sosyalmedia/profilim") {
      setShowSocialMedia(true);
      setSettingsDrawerOpen(false);
      setShowAuthModal(false);
      setProfileUsernameFromUrl("");
      setViewedProfile(null);
      setActivePage("Profilim");
      return "/profilim";
    }

    if (normalized.startsWith("/sosyalmedia/")) {
      setShowSocialMedia(true);
      const rawSegment = normalized.slice("/sosyalmedia/".length);
      const decodedSegment = decodeURIComponent(rawSegment);
      const lowerSegment = decodedSegment.toLowerCase();

      if (SOCIAL_ROUTE_PAGES[lowerSegment]) {
        setProfileUsernameFromUrl("");
        setViewedProfile(null);
        setActivePage(SOCIAL_ROUTE_PAGES[lowerSegment]);
        return `/${lowerSegment}`;
      }

      setProfileUsernameFromUrl(decodedSegment);
      return `/${encodeURIComponent(decodedSegment)}`;
    }

    if (normalized !== "/" && !normalized.slice(1).includes("/")) {
      const decodedSegment = decodeURIComponent(normalized.slice(1));
      const lowerSegment = decodedSegment.toLowerCase();
      if (!RESERVED_ROOT_PATHS.has(lowerSegment)) {
        setShowSocialMedia(true);
        setSettingsDrawerOpen(false);
        setShowAuthModal(false);
        setProfileUsernameFromUrl(decodedSegment);
        return normalized;
      }
    }

    return "/";
  }
  function navigateToPath(path) {
    const normalized = path.replace(/\/+$/, "") || "/";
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
    navigateToPath("/");
  }
 
  useEffect(() => {
    syncRouteState(window.location.pathname);
    const onPopState = () => syncRouteState(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [villageBySlug, cultureBySlug]);
 
useEffect(() => {
  if (!authReady || !user?.id) return;

  const normalized = window.location.pathname.replace(/\/+$/, "") || "/";
  const currentUsername = getUsername();

  if ((normalized === "/profilim" || normalized === "/sosyalmedia/profilim") && currentUsername) {
    const ownPath = `/${encodeURIComponent(currentUsername)}`;
    if (window.location.pathname !== ownPath) {
      window.history.replaceState({}, "", ownPath);
    }
    setActivePage("Profilim");
    return;
  }

  if (!profileUsernameFromUrl) return;
  if (SOCIAL_ROUTE_PAGES[profileUsernameFromUrl.toLowerCase()]) return;

  let cancelled = false;

  const loadProfileFromUrl = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .ilike("username", profileUsernameFromUrl)
      .maybeSingle();

    if (cancelled) return;

    if (error) {
      console.error("URL profil yÃ¼kleme hatasÄ±:", error);
      return;
    }

    if (data?.id) {
      await openUserProfile(data.id);
    } else {
      setMessage("Bu kullanÄ±cÄ± profili bulunamadÄ±.");
    }
  };

  loadProfileFromUrl();

  return () => {
    cancelled = true;
  };
}, [authReady, profileUsernameFromUrl, user?.id, profile?.username]);
 
  useEffect(() => {
    const normalized = window.location.pathname.replace(/\/+$/, "") || "/";
    let title = "Ã‡EÃ‡EN DASKÃœP â€“ Ã‡eÃ§en KÃ¶yleri, KÃ¼ltÃ¼rÃ¼ ve DayanÄ±ÅŸma";
    if (activeVillageModal) {
      title = `${activeVillageModal.name} KÃ¶yÃ¼ | KÃ¶ylerimiz | Ã‡EÃ‡EN DASKÃœP`;
    } else if (activeCultureModal) {
      title = `${activeCultureModal.name} | KÃ¼ltÃ¼rÃ¼mÃ¼z | Ã‡EÃ‡EN DASKÃœP`;
    } else if (showVillages || normalized === "/koylerimiz") {
      title = "KÃ¶ylerimiz | Ã‡EÃ‡EN DASKÃœP";
    } else if (showCulture || normalized === "/kulturumuz") {
      title = "KÃ¼ltÃ¼rÃ¼mÃ¼z | Ã‡EÃ‡EN DASKÃœP";
    } else if (showAbout || normalized === "/hakkimizda") {
      title = "HakkÄ±mÄ±zda | Ã‡EÃ‡EN DASKÃœP";
    } else if (showContact || normalized === "/iletisim") {
      title = "Ä°letiÅŸim | Ã‡EÃ‡EN DASKÃœP";
    } else if (showCommunityRules || normalized === "/topluluk-kurallari") {
      title = "Topluluk KurallarÄ± | Ã‡EÃ‡EN DASKÃœP";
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
      <strong>Bilgilendirme:</strong> Bu listedeki bazÄ± yerleÅŸimlerde gÃ¼nÃ¼mÃ¼zde
      de Ã‡eÃ§en ailelerin yaÅŸadÄ±ÄŸÄ± bildirilirken, bazÄ±larÄ± yalnÄ±zca geÃ§miÅŸteki
      iskÃ¢n ve gÃ¶Ã§ kayÄ±tlarÄ±nda yer alan tarihÃ® yerleÅŸimlerdir; bazÄ± kayÄ±tlarda
      ise kaynaklar arasÄ± ad veya nÃ¼fus farklÄ±lÄ±klarÄ± not dÃ¼ÅŸÃ¼lmÃ¼ÅŸtÃ¼r. Her
      kayÄ±tta gÃ¼ncel yaÅŸam ve iskÃ¢n durumuna dair bilgi belirtilmiÅŸtir.
    </div>
  );
 
  const hakkimizdaIcerigi = (
  <div className="about-content">
    <h1>Ã‡EÃ‡EN DASKÃœP</h1>
    <p>Ã‡eÃ§en kÃ¼ltÃ¼rÃ¼nÃ¼ merkezine alan, herkese aÃ§Ä±k topluluk platformu.</p>
    
    <h2>Biz kimiz?</h2>
    <p>
      Ã‡EÃ‡EN DASKÃœP, Ã‡eÃ§en halkÄ±nÄ±n tarihini, kÃ¼ltÃ¼rÃ¼nÃ¼, geleneklerini ve
      toplumsal hafÄ±zasÄ±nÄ± merkezine alan, herkese aÃ§Ä±k kÃ¼ltÃ¼rel bir topluluk
      platformudur.
    </p>
    <p>
      Platformumuz, Ã‡eÃ§en kÃ¼ltÃ¼rÃ¼nÃ¼ yaÅŸatmak, ortak geÃ§miÅŸimizi korumak ve
      gelecek nesillere aktarmak amacÄ±yla oluÅŸturulmuÅŸtur. Bununla birlikte
      aynÄ± coÄŸrafyayÄ± paylaÅŸan farklÄ± halklardan, kÃ¼ltÃ¼rlerden ve topluluklardan
      insanlarÄ± ortak bir buluÅŸma, tanÄ±ÅŸma ve dayanÄ±ÅŸma zemininde bir araya
      getirmeyi amaÃ§lamaktadÄ±r.
    </p>
    <p>
      Bizi bir araya getiren yalnÄ±zca ortak bir geÃ§miÅŸ deÄŸil; aynÄ± zamanda
      dilimiz, geleneklerimiz, aile baÄŸlarÄ±mÄ±z, komÅŸuluk kÃ¼ltÃ¼rÃ¼mÃ¼z ve gelecek
      nesillere bÄ±rakmak istediÄŸimiz ortak mirastÄ±r.
    </p>

    <h2>Tarihimiz, kÃ¶klerimiz ve ortak coÄŸrafyamÄ±z</h2>
    <p>
      KÃ¶kenleri Kuzey Kafkasya'ya dayanan Ã‡eÃ§en halkÄ±, tarih boyunca zorlu
      mÃ¼cadelelerden ve bÃ¼yÃ¼k gÃ¶Ã§lerden geÃ§miÅŸtir. Ã–zellikle 19. yÃ¼zyÄ±lda
      yaÅŸanan savaÅŸlar ve siyasi geliÅŸmeler sonucunda Ã§ok sayÄ±da Ã‡eÃ§en,
      yurdunu terk ederek OsmanlÄ± topraklarÄ±na gÃ¶Ã§ etmek zorunda kalmÄ±ÅŸtÄ±r.
    </p>
    <p>
      Anadolu'nun farklÄ± bÃ¶lgelerine yerleÅŸen Ã‡eÃ§en aileler, yeni yaÅŸam
      alanlarÄ±nda zamanla kÃ¶yler kurmuÅŸ; TÃ¼rkler ve aynÄ± coÄŸrafyada yaÅŸayan
      diÄŸer halklarla komÅŸuluk, hÄ±sÄ±mlÄ±k ve dayanÄ±ÅŸma baÄŸlarÄ± geliÅŸtirmiÅŸ,
      kÃ¼ltÃ¼rel deÄŸerlerini kuÅŸaktan kuÅŸaÄŸa aktarmÄ±ÅŸtÄ±r.
    </p>
    <p>
      BugÃ¼n TÃ¼rkiye'nin farklÄ± ÅŸehirlerinde yaÅŸayan Ã‡eÃ§en topluluklarÄ± ve
      onlarla aynÄ± yaÅŸam alanlarÄ±nÄ±, hatÄ±ralarÄ± ve kÃ¼ltÃ¼rel deÄŸerleri paylaÅŸan
      diÄŸer topluluklar, bu ortak yaÅŸam kÃ¼ltÃ¼rÃ¼nÃ¼n bir parÃ§asÄ±dÄ±r.
    </p>

    <h2>AmacÄ±mÄ±z</h2>
    <p>
      Ã‡EÃ‡EN DASKÃœP olarak amacÄ±mÄ±z, geÃ§miÅŸimizle geleceÄŸimiz arasÄ±nda gÃ¼Ã§lÃ¼
      bir baÄŸ kurarken kÃ¼ltÃ¼rel paylaÅŸÄ±mÄ±, toplumsal dayanÄ±ÅŸmayÄ± ve karÅŸÄ±lÄ±klÄ±
      anlayÄ±ÅŸÄ± geliÅŸtiren kapsayÄ±cÄ± bir buluÅŸma alanÄ± oluÅŸturmaktÄ±r:
    </p>
    <ul>
      <li>Ã‡eÃ§en tarihini, kÃ¼ltÃ¼rÃ¼nÃ¼ ve ortak coÄŸrafyamÄ±zdaki komÅŸuluk mirasÄ±nÄ± tanÄ±tmak.</li>
      <li>TÃ¼rkiye'deki Ã‡eÃ§en kÃ¶ylerini tanÄ±mak ve tanÄ±tmak.</li>
      <li>KÃ¶ylerimizin tarihlerini, fotoÄŸraflarÄ±nÄ± ve hatÄ±ralarÄ±nÄ± gelecek nesillere aktarmak.</li>
      <li>FarklÄ± ÅŸehirlerde yaÅŸayan Ã‡eÃ§enler arasÄ±ndaki iletiÅŸimi gÃ¼Ã§lendirmek.</li>
      <li>DiÄŸer halklardan ve kÃ¼ltÃ¼rlerden insanlarla tanÄ±ÅŸma, iletiÅŸim ve kÃ¼ltÃ¼rel paylaÅŸÄ±m ortamÄ± oluÅŸturmak.</li>
      <li>KÃ¼ltÃ¼rel deÄŸerlerimizi, geleneklerimizi ve dilimizi saygÄ± Ã§erÃ§evesinde yaÅŸatmak.</li>
      <li>GenÃ§ nesillerin hem kendi kÃ¶klerini tanÄ±masÄ±na hem de farklÄ± kÃ¼ltÃ¼rleri anlamasÄ±na katkÄ± saÄŸlamak.</li>
      <li>Toplumsal dayanÄ±ÅŸmayÄ±, kardeÅŸliÄŸi, karÅŸÄ±lÄ±klÄ± saygÄ±yÄ± ve birlik ruhunu geliÅŸtirmek.</li>
    </ul>

    <h2>GeleceÄŸe bakÄ±ÅŸÄ±mÄ±z</h2>
    <p>
      GeÃ§miÅŸimizi unutmadan, kimliÄŸimizi koruyarak ve dostluklarÄ±mÄ±zÄ± bÃ¼yÃ¼terek
      geleceÄŸe yÃ¼rÃ¼mek istiyoruz. BÃ¼yÃ¼klerimizin hatÄ±ralarÄ±nÄ±, kÃ¶ylerimizin
      hikÃ¢yelerini ve ortak kÃ¼ltÃ¼rel mirasÄ±mÄ±zÄ± yalnÄ±zca bugÃ¼n iÃ§in deÄŸil,
      bizden sonraki nesiller iÃ§in de korumayÄ± Ã¶nemsiyoruz.
    </p>
    <p>
      Ã‡EÃ‡EN DASKÃœP olarak Ã‡eÃ§en kÃ¼ltÃ¼rÃ¼nÃ¼ yaÅŸatÄ±rken farklÄ± kÃ¼ltÃ¼rlerin de
      birbirini tanÄ±dÄ±ÄŸÄ±, insanlarÄ±n ortak deÄŸerler etrafÄ±nda buluÅŸtuÄŸu ve
      dostluk baÄŸlarÄ±nÄ±n gÃ¼Ã§lendiÄŸi bir topluluk oluÅŸturmayÄ± hedefliyoruz.
    </p>
    <p>
      Ã‡Ã¼nkÃ¼ biliyoruz ki bir toplumu yaÅŸatan yalnÄ±zca geÃ§miÅŸi deÄŸil;
      kÃ¶klerinden aldÄ±ÄŸÄ± deÄŸerleri saygÄ±, dayanÄ±ÅŸma ve ortak gelecekle
      geleceÄŸe taÅŸÄ±yabilmesidir.
    </p>

    <h3>Ã‡EÃ‡EN DASKÃœP</h3>
  </div>
);
 
  const kulturumuzIcerigi = (
    <div className="about-content">
      <h1>Ã‡EÃ‡EN KÃœLTÃœRÃœ</h1>
      <h3>GeÃ§miÅŸten GeleceÄŸe TaÅŸÄ±nan Bir Miras</h3>
      <p>
        KÃ¼ltÃ¼rÃ¼mÃ¼zÃ¼ tanÄ±yÄ±n, geleneklerimizi ve ortak
        deÄŸerlerimizi birlikte yaÅŸatalÄ±m.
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
                "ğŸ“·"
              )}
            </div>
            <h3>{culture.name}</h3>
            <p>{culture.description}</p>
            <span>KeÅŸfet â†’</span>
          </div>
        ))}
      </div>
    </div>
  );
 
  const iletisimIcerigi = (
    <div className="about-content">
      <h1>BÄ°ZÄ°MLE Ä°LETÄ°ÅÄ°ME GEÃ‡Ä°N</h1>
      <h3>Ã‡EÃ‡EN DASKÃœP.</h3>
      <p>
        Ã‡EÃ‡EN DASKÃœP ile ilgili gÃ¶rÃ¼ÅŸ, Ã¶neri, soru ve taleplerinizi
        bize iletebilirsiniz.
      </p>
      <p>
        KÃ¶ylerimiz, kÃ¼ltÃ¼rÃ¼mÃ¼z ve dijital platformumuz hakkÄ±ndaki
        dÃ¼ÅŸÃ¼nceleriniz bizim iÃ§in deÄŸerlidir.
      </p>
      <h2>Ä°letiÅŸim Bilgilerimiz</h2>
      <p>
        <strong>E-posta:</strong>{" "}
        <a href="mailto:cecendaskup@gmail.com">
          cecendaskup@gmail.com
        </a>
      </p>
      <p>
        MesajlarÄ±nÄ±zÄ± bekliyoruz. Ä°lginiz ve katkÄ±larÄ±nÄ±z iÃ§in
        teÅŸekkÃ¼r ederiz.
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

  // Kendi profilini aÃ§Ä±yorsa
  if (profileId === user?.id) {
    setViewedProfile(null);
    setViewedProfileFriendCount(null);
    setProfileUsernameFromUrl("");

    const ownProfilePath = `/${encodeURIComponent(getUsername())}`;

    if (getUsername() && window.location.pathname !== ownProfilePath) {
      window.history.pushState({}, "", ownProfilePath);
    }

    setActivePage("Profilim");
    return;
  }

  // BaÅŸka bir Ã¼yenin profilini aÃ§Ä±yorsa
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
      setMessage("KullanÄ±cÄ± profili bulunamadÄ±.");
      return;
    }

    setViewedProfile(data);

    if (data.username) {
      const profilePath = `/${encodeURIComponent(data.username)}`;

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
      console.error("Profil arkadaÅŸ sayÄ±sÄ± alÄ±namadÄ±:", countError);
      setViewedProfileFriendCount(null);
    } else {
      setViewedProfileFriendCount(Number(friendCount) || 0);
    }

    setActivePage("ÃœyeProfili");
  } catch (error) {
    console.error("Profil aÃ§Ä±lamadÄ±:", error);
    setMessage("Profil aÃ§Ä±lÄ±rken bir hata oluÅŸtu.");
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
        "Hedef alandan doÄŸrudan bir Ã¼ye profili eÅŸleÅŸtirilemedi. @kullaniciadÄ± veya gÃ¶nderi baÄŸlantÄ±sÄ±nÄ± kontrol edin."
      );
    } catch (err) {
      console.error("ÅikÃ¢yet edilen Ã¼ye profili aÃ§Ä±lamadÄ±:", err);
      setAdminFeedback("Ãœye profili aÃ§Ä±lÄ±rken hata oluÅŸtu: " + err.message);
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
      console.error("YÃ¶netici ÅŸikÃ¢yet listesi yÃ¼klenemedi:", err);
      setAdminReportsError(
        "ÅikÃ¢yetler yÃ¼klenemedi. Supabase'de reports tablosu iÃ§in yÃ¶netici SELECT RLS iznini kontrol edin: " +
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
      setAdminFeedback("Bu ÅŸikÃ¢yet sonuÃ§landÄ±rÄ±lmÄ±ÅŸ. Verilen karar sonradan deÄŸiÅŸtirilemez.");
      return;
    }
    if (!["reviewing", "rejected"].includes(nextStatus)) {
      setAdminFeedback("GeÃ§ersiz ÅŸikÃ¢yet durumu.");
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
 
      setAdminFeedback(`ÅikÃ¢yet durumu "${nextStatus}" olarak gÃ¼ncellendi.`);
    } catch (err) {
      console.error("ÅikÃ¢yet durumu gÃ¼ncellenemedi:", err);
      setAdminFeedback(
        "Durum gÃ¼ncellenemedi. Supabase'de reports tablosu iÃ§in UPDATE RLS iznini kontrol edin: " +
          err.message
      );
    } finally {
      setAdminActionBusyId(null);
    }
  };
 
  const openSanctionDialog = (reportItem) => {
    if (!reportItem || !isAdmin) return;
    if (["accepted", "rejected"].includes(reportItem.status)) {
      setAdminFeedback("Bu ÅŸikÃ¢yet sonuÃ§landÄ±rÄ±lmÄ±ÅŸ. AynÄ± ÅŸikÃ¢yet Ã¼zerinde yeniden iÅŸlem yapÄ±lamaz.");
      return;
    }
    setSanctionModalReport(reportItem);
    setSanctionType("warning");
    setSanctionReason(reportItem.description || reportItem.reason || "");
    setAdminFeedback("");
  };
 
  const resolveReportedMember = async (reportItem) => {
    if (!reportItem?.target) throw new Error("ÅikÃ¢yet hedefi boÅŸ.");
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
 
    throw new Error("ÅikÃ¢yet hedefinden Ã¼ye otomatik olarak bulunamadÄ±. Hedefin @kullanÄ±cÄ±adÄ± veya #gonderi-ID biÃ§iminde olduÄŸundan emin olun.");
  };
 
  const applySanctionToReport = async () => {
    if (!user || !isAdmin || !sanctionModalReport || sanctionSubmitting) return;
    const reason = sanctionReason.trim();
    if (!reason) {
      setAdminFeedback("Ceza gerekÃ§esini yazmalÄ±sÄ±nÄ±z.");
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
        throw new Error("YÃ¶netici kendi hesabÄ±na bu panel Ã¼zerinden ceza veremez.");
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
        if (!days) throw new Error("GeÃ§ersiz ceza tÃ¼rÃ¼ seÃ§ildi.");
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
        throw new Error("Ãœye profili gÃ¼ncellenemedi. YÃ¶netici kimliÄŸi veya profiles UPDATE RLS politikasÄ±nÄ± kontrol edin.");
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
        // Ceza kaydÄ± oluÅŸturulamazsa profil deÄŸiÅŸikliÄŸini geri al.
        await supabase.from("profiles").update(previousProfileValues).eq("id", member.id);
        profileWasUpdated = false;
        throw sanctionError;
      }
 
      const sanctionLabels = {
        warning: "UyarÄ±",
        "1_day": "1 gÃ¼nlÃ¼k kÄ±sÄ±tlama",
        "7_days": "7 gÃ¼nlÃ¼k kÄ±sÄ±tlama",
        "30_days": "30 gÃ¼nlÃ¼k kÄ±sÄ±tlama",
        "1_year": "1 yÄ±llÄ±k kÄ±sÄ±tlama",
        permanent: "KalÄ±cÄ± engelleme",
      };
      const sanctionLabel = sanctionLabels[sanctionTypeValue] || "Topluluk yaptÄ±rÄ±mÄ±";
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
 
      // Ceza bildirimi hem yaptÄ±rÄ±m uygulanan Ã¼yeye hem de ÅŸikÃ¢yeti
      // oluÅŸturan Ã¼yeye gÃ¶nderilir. Bildirim hatasÄ±, uygulanmÄ±ÅŸ cezayÄ± geri almaz.
      const notificationRows = [
        {
          user_id: member.id,
          title: "HesabÄ±nÄ±za topluluk yaptÄ±rÄ±mÄ± uygulandÄ±",
          message: `${sanctionLabel}. GerekÃ§e: ${reason}`,
          type: "sanction",
          is_read: false,
          related_report_id: sanctionModalReport.id,
        },
      ];
      const reporterId = sanctionModalReport.reporter_id;
      if (reporterId && reporterId !== member.id && reporterId !== user.id) {
        notificationRows.push({
          user_id: reporterId,
          title: "ÅikÃ¢yetiniz sonuÃ§landÄ±rÄ±ldÄ±",
          message: `ÅikÃ¢yetiniz incelendi ve kabul edildi. Ä°lgili Ã¼yeye ${sanctionLabel.toLocaleLowerCase("tr-TR")} uygulandÄ±.`,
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
        console.error("Ceza/ÅŸikÃ¢yet bildirimleri oluÅŸturulamadÄ±:", notificationError);
        notificationErrorMessage = ` Bildirimler gÃ¶nderilemedi: ${notificationError.message}. notifications INSERT RLS politikasÄ±nÄ± kontrol edin.`;
      }
 
      setSanctionModalReport(null);
      if (reportError) {
        setAdminFeedback(`Ceza @${member.username || "Ã¼ye"} hesabÄ±na uygulandÄ±; ancak ÅŸikÃ¢yet durumu gÃ¼ncellenemedi: ${reportError.message}.${notificationErrorMessage}`);
      } else {
        setAdminFeedback(`${sanctionLabel} @${member.username || "Ã¼ye"} hesabÄ±na uygulandÄ± ve ÅŸikÃ¢yet kabul edildi.${notificationErrorMessage}`);
      }
    } catch (err) {
      console.error("Ceza uygulanamadÄ±:", err);
      if (profileWasUpdated && member && previousProfileValues) {
        await supabase.from("profiles").update(previousProfileValues).eq("id", member.id);
      }
      setAdminFeedback("Ceza uygulanamadÄ±: " + (err?.message || "Bilinmeyen hata"));
    } finally {
      setSanctionSubmitting(false);
    }
  };
 
  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      setMessage("LÃ¼tfen bir fotoÄŸraf dosyasÄ± seÃ§in.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage("FotoÄŸraf boyutu en fazla 5 MB olabilir.");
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
      setMessage("Profil fotoÄŸrafÄ±n baÅŸarÄ±yla gÃ¼ncellendi! ğŸº");
    } catch (error) {
      setMessage("FotoÄŸraf yÃ¼klenemedi: " + error.message);
    } finally {
      setAvatarLoading(false);
      e.target.value = "";
    }
  };
 
  const removeAvatar = async () => {
    if (!user || !profile?.avatar_url || avatarLoading) return;
    if (!window.confirm("Profil fotoÄŸrafÄ±nÄ± kaldÄ±rmak istiyor musun?")) return;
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
      setMessage("Profil fotoÄŸrafÄ±n kaldÄ±rÄ±ldÄ±.");
    } catch (error) {
      setMessage("FotoÄŸraf kaldÄ±rÄ±lamadÄ±: " + error.message);
    } finally {
      setAvatarLoading(false);
    }
  };
 
  const getAuthor = () => {
    const name = getUsername();
    return name ? "@" + name : "Ã‡EÃ‡EN DASKÃœP Ãœyesi";
  };
 
  const formatLastSeen = (lastSeenAt) => {
    if (!lastSeenAt) return "HenÃ¼z aktiflik bilgisi yok";
    const difference = Math.max(0, Date.now() - new Date(lastSeenAt).getTime());
    if (difference < 2 * 60 * 1000) return "Åu an aktif";
    const minutes = Math.floor(difference / 60000);
    if (minutes < 60) return `${minutes} dakika Ã¶nce aktifti`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat Ã¶nce aktifti`;
    const days = Math.floor(hours / 24);
    return `${days} gÃ¼n Ã¶nce aktifti`;
  };
 
  const isOnline = (lastSeenAt) => {
    if (!lastSeenAt) return false;
    return Date.now() - new Date(lastSeenAt).getTime() < 2 * 60 * 1000;
  };
 
  const renderPersonAvatar = (person, size = 46, darkBg = false) => {
    const label =
      `${person?.first_name || ""} ${person?.last_name || ""}`.trim() ||
      person?.username ||
      "Ãœye";
 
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
            alt={`${label} profil fotoÄŸrafÄ±`}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          "ğŸº"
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
          ? "TarayÄ±cÄ± bildirimleri etkinleÅŸtirildi! ğŸº"
          : "TarayÄ±cÄ± bildirim izni verilmedi."
      );
    } catch (error) {
      console.error("Bildirim izni hatasÄ±:", error);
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
      console.error("OkunmamÄ±ÅŸ mesaj sayÄ±sÄ± alÄ±namadÄ±:", error);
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
      console.error("KiÅŸi bazlÄ± mesaj sayÄ±sÄ± alÄ±namadÄ±:", error);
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
            setIncomingNotice("Yeni bir Ã¶zel mesajÄ±n var! ğŸ’¬");
            if (
              "Notification" in window &&
              Notification.permission === "granted"
            ) {
              new Notification("Ã‡EÃ‡EN DASKÃœP", {
                body: "Yeni bir Ã¶zel mesajÄ±n var! ğŸ’¬",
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
      console.error("Mesaj Ã§Ã¶zÃ¼lemedi:", err);
      return "ğŸ”’ Bu cihazda anahtar bulunamadÄ±ÄŸÄ± iÃ§in mesaj Ã§Ã¶zÃ¼lemedi.";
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
      console.error("Mesajlar yÃ¼klenemedi:", error);
      setMessage("Mesajlar yÃ¼klenemedi: " + error.message);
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
        console.error("Mesajlar okundu olarak iÅŸaretlenemedi:", readError);
      }
      await fetchUnreadCount();
      await fetchUnreadBySender();
    }
    setMessagesLoading(false);
  };
 
  const deleteConversation = async (friendId) => {
    if (!user || !friendId) return;
    if (!window.confirm("Bu kiÅŸiyle olan mesaj kutunu silmek istiyor musun?")) {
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
      setMessage("Mesaj veritabanÄ±ndan silinemedi.");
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
          content: "[E2EE Åifreli Mesaj]",
          e2ee_payload: {
            v: 1,
            for_receiver: encrypted,
            for_sender: encrypted,
          },
        };
      } catch (err) {
        console.error("Mesaj ÅŸifrelenemedi:", err);
        setMessage("Mesaj ÅŸifrelenirken bir hata oluÅŸtu.");
        return false;
      }
    }
 
    const { data, error } = await supabase
      .from("direct_messages")
      .insert(payloadToInsert)
      .select()
      .single();
 
    if (error) {
      setMessage("Mesaj gÃ¶nderilemedi: " + error.message);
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
      console.error("Bildirimler yÃ¼klenemedi:", error);
      setNotificationsError("Bildirimler yÃ¼klenemedi: " + error.message);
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
      console.error("Bildirim okundu yapÄ±lamadÄ±:", error);
      setNotificationsError("Bildirim gÃ¼ncellenemedi: " + error.message);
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
        : `${person?.first_name || ""} ${person?.last_name || ""}`.trim() || person?.username || "Ãœye",
    });
    setFriendListModalProfiles([]);
    setFriendListModalError("");
    setFriendListModalLoading(true);
    try {
      const { data, error } = await supabase.rpc("get_public_friends", { profile_uuid: profileId });
      if (error) throw error;
      setFriendListModalProfiles(data || []);
    } catch (error) {
      console.error("ArkadaÅŸ listesi yÃ¼klenemedi:", error);
      setFriendListModalError("ArkadaÅŸ listesi yÃ¼klenemedi: " + error.message);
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
      console.error("ArkadaÅŸlÄ±klar yÃ¼klenemedi:", error);
      setMessage("ArkadaÅŸlÄ±klar yÃ¼klenemedi: " + error.message);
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
      console.error("Ãœye profilleri yÃ¼klenemedi:", profileError);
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
            console.error("Bildirim profili alÄ±namadÄ±:", error);
          }
          const senderName = sender
            ? `${sender.first_name || ""} ${sender.last_name || ""}`.trim()
            : "Bir kullanÄ±cÄ±";
          setFriendRequestNotice(
            `${senderName} sana arkadaÅŸlÄ±k isteÄŸi gÃ¶nderdi! ğŸº`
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
            const notification = new Notification("Ã‡EÃ‡EN DASKÃœP ğŸº", {
              body: `${senderName} sana arkadaÅŸlÄ±k isteÄŸi gÃ¶nderdi.`,
              icon: "/cecen-logo.png.png",
              tag: `friend-request-${request.id}`,
            });
            notification.onclick = () => {
              window.focus();
              setActivePage("ArkadaÅŸlar");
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
        console.error("Ä°stek reddedilemedi:", error);
        setMessage("Ä°stek reddedilemedi: " + error.message);
        return;
      }
      if (!data || data.length === 0) {
        setMessage("Ä°stek silinemedi. Yetki veya RLS ayarlarÄ±nÄ± kontrol edin.");
        return;
      }
      setMessage("ArkadaÅŸlÄ±k isteÄŸi reddedildi.");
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
      console.error("Ä°ÅŸlem baÅŸarÄ±sÄ±z:", error);
      setMessage("Ä°ÅŸlem baÅŸarÄ±sÄ±z: " + error.message);
      return;
    }
    setMessage("ArkadaÅŸlÄ±k isteÄŸi kabul edildi! ğŸº");
    await loadFriendships();
  };
 
  const removeFriend = async (friendId) => {
    if (!user) return;
    if (!window.confirm("Bu kiÅŸiyi arkadaÅŸlarÄ±ndan silmek istediÄŸine emin misin?")) {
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
      console.error("ArkadaÅŸ silinemedi:", error);
      setMessage("ArkadaÅŸ silinemedi: " + error.message);
      return;
    }
    if (!data || data.length === 0) {
      setMessage("ArkadaÅŸ silinemedi. Yetki veya RLS ayarlarÄ±nÄ± kontrol edin.");
      return;
    }
    setMessage("ArkadaÅŸ listenden kaldÄ±rÄ±ldÄ±. ğŸº");
    await loadFriendships();
    if (viewedProfile?.id === friendId) {
      const { data: updatedCount, error: countError } = await supabase.rpc(
        "get_public_friend_count",
        { profile_uuid: friendId }
      );
      if (countError) {
        console.error("Profil arkadaÅŸ sayÄ±sÄ± gÃ¼ncellenemedi:", countError);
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
      console.error("Ãœye arama hatasÄ±:", error);
      setMessage("Ãœyeler aranÄ±rken bir hata oluÅŸtu: " + error.message);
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
            ? "Bu kiÅŸi zaten arkadaÅŸÄ±nÄ±z."
            : "Bu kiÅŸiyle zaten bekleyen bir arkadaÅŸlÄ±k isteÄŸiniz var."
        );
        return;
      }
      const { error } = await supabase.from("friendships").insert({
        requester_id: user.id,
        receiver_id: receiverId,
        status: "pending",
      });
      if (error) throw error;
      setMessage("ArkadaÅŸlÄ±k isteÄŸi baÅŸarÄ±yla gÃ¶nderildi! ğŸº");
      await loadFriendships();
    } catch (error) {
      console.error("ArkadaÅŸlÄ±k isteÄŸi hatasÄ±:", error);
      setMessage("ArkadaÅŸlÄ±k isteÄŸi gÃ¶nderilemedi: " + error.message);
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
      setMessage("ArkadaÅŸlÄ±k isteÄŸi iptal edildi.");
      await loadFriendships();
    } catch (error) {
      setMessage("Ä°stek iptal edilemedi: " + error.message);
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
        setMessage("Yeni ÅŸifrenizi belirleyebilirsiniz.");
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
          "Aktiflik gÃ¼ncellenemedi:",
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
      console.warn("PaylaÅŸÄ±m tercihi okunamadÄ±:", error);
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
        setMessage("Profil yÃ¼klenemedi: " + error.message);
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
        console.error("E2EE anahtarÄ± hazÄ±rlanamadÄ±:", e);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [user]);
 
  useEffect(() => {
    if (user && isAdmin && activePage === "YÃ¶netici Paneli") {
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
        // Profil bilgileri yalnÄ±zca ek bilgi niteliÄŸindedir. Anonim ziyaretÃ§inin
        // profiles tablosunu okuyamamasÄ± herkese aÃ§Ä±k gÃ¶nderilerin yÃ¼klenmesini engellemez.
        if (user && authorIds.length > 0) {
          const { data: authorProfiles, error: profileError } = await supabase
            .from("profiles")
            .select("id,username,avatar_url")
            .in("id", authorIds);
          if (profileError) {
            console.warn("Yazar profilleri alÄ±namadÄ±; gÃ¶nderiler author alanÄ±yla gÃ¶sterilecek:", profileError);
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
          return "Ã‡EÃ‡EN DASKÃœP Ãœyesi";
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
        console.error("GÃ¶nderiler yÃ¼klenemedi:", error);
        setMessage("GÃ¶nderiler yÃ¼klenemedi: " + error.message);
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
          throw new Error("Ad ve soyad alanlarÄ±nÄ± doldurun.");
        }
        if (password !== confirmPassword) {
          throw new Error("Åifreler eÅŸleÅŸmiyor!");
        }
        if (password.length < 6) {
          throw new Error("Åifreniz en az 6 karakter olmalÄ±dÄ±r.");
        }
        if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
          throw new Error("KullanÄ±cÄ± adÄ± 3-20 karakter olmalÄ±dÄ±r.");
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
          "KayÄ±t baÅŸarÄ±lÄ±! E-posta doÄŸrulama baÄŸlantÄ±sÄ±nÄ± kontrol edin."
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
        setMessage("Bu kullanÄ±cÄ± adÄ± veya e-posta zaten kullanÄ±lÄ±yor.");
      } else {
        setMessage(error.message || "Bir hata oluÅŸtu.");
      }
    } finally {
      setLoading(false);
    }
  }
 
  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setMessage("Ã–nce e-posta adresinizi yazÄ±n.");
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
          : "Åifre yenileme baÄŸlantÄ±sÄ± e-posta adresinize gÃ¶nderildi."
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
      setMessage("Åifreniz en az 6 karakter olmalÄ±dÄ±r.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setMessage("Åifreler eÅŸleÅŸmiyor.");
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
        "Åifreniz baÅŸarÄ±yla gÃ¼ncellendi. Yeni ÅŸifrenizle giriÅŸ yapabilirsiniz."
      );
    } catch (error) {
      setMessage(error.message || "Åifre gÃ¼ncellenemedi.");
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
      setActivePage("AkÄ±ÅŸ");
      setMessage("");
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
      setMessage("LÃ¼tfen geÃ§erli bir fotoÄŸraf dosyasÄ± seÃ§in.");
      e.target.value = "";
      return;
    }
 
    const maxBytes = 6 * 1024 * 1024;
    if (file.size > maxBytes) {
      setMessage("FotoÄŸraf boyutu en fazla 6 MB olabilir.");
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
      setMessage("PaylaÅŸÄ±mÄ±n baÅŸarÄ±yla yayÄ±nlandÄ±!");
    } catch (error) {
      setMessage("PaylaÅŸÄ±m yapÄ±lamadÄ±: " + error.message);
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
      setMessage("GÃ¶nderi gÃ¼ncellendi.");
    } catch (error) {
      setMessage("GÃ¶nderi gÃ¼ncellenemedi: " + error.message);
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
      setMessage("GÃ¶nderi silinemedi: " + error.message);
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
        console.error("GÃ¶rsel silinemedi:", storageErr);
      }
    }
 
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setMessage("GÃ¶nderi silindi.");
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
          "Yorum silinemedi. YalnÄ±zca kendi yorumunuzu silebilirsiniz."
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
      setMessage("Yorumun baÅŸarÄ±yla gÃ¶nderildi.");
    } catch (error) {
      setMessage("Yorum gÃ¶nderilemedi: " + error.message);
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
          âœ… Kabul Et
        </button>
        <button
          type="button"
          style={REJECT_BTN_STYLE}
          onClick={() => respondFriendRequest(personId, "rejected")}
        >
          âŒ Reddet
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
            onClick={() => user ? openUserProfile(post.user_id) : (setMode("login"), setMessage("Ãœye profillerini ayrÄ±ntÄ±lÄ± gÃ¶rÃ¼ntÃ¼lemek iÃ§in giriÅŸ yapÄ±n."), setShowAuthModal(true))}
          >
            {post.avatar_url ? (
              <img
                src={post.avatar_url}
                alt={`${post.author} profil fotoÄŸrafÄ±`}
              />
            ) : (
              "ğŸº"
            )}
          </button>
          <div>
            <button
              type="button"
              className="profile-name-link"
              onClick={() => user ? openUserProfile(post.user_id) : (setMode("login"), setMessage("Ãœye profillerini ayrÄ±ntÄ±lÄ± gÃ¶rÃ¼ntÃ¼lemek iÃ§in giriÅŸ yapÄ±n."), setShowAuthModal(true))}
            >
              <strong>{post.author}</strong>
            </button>
            <small>{post.date}</small>
          </div>
          <div style={{ marginLeft: "auto", position: "relative" }}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === post.id ? null : post.id)}
              aria-label="GÃ¶nderi seÃ§enekleri"
              aria-expanded={openMenu === post.id}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: "25px",
                padding: "4px 10px",
              }}
            >
              â‹®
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
                  ğŸ”— BaÄŸlantÄ±yÄ± Kopyala
                </button>
                {!isOwner && (
                  <button
                    type="button"
                    style={{ ...MENU_BUTTON_STYLE, color: "#c62828" }}
                    onClick={() => user ? openPostReport(post) : (setMode("login"), setMessage("GÃ¶nderiyi ÅŸikÃ¢yet etmek iÃ§in giriÅŸ yapÄ±n."), setShowAuthModal(true))}
                  >
                    ğŸš© ÅikÃ¢yet Et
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
                      âœï¸ DÃ¼zenle
                    </button>
                    <button
                      type="button"
                      style={{ ...MENU_BUTTON_STYLE, color: "#c62828" }}
                      onClick={() => {
                        setOpenMenu(null);
                        deletePost(post.id);
                      }}
                    >
                      ğŸ—‘ï¸ Sil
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
              VazgeÃ§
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
      alt={`${post.author} paylaÅŸÄ±m gÃ¶rseli`}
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
              onClick={() => user ? likePost(post.id) : (setMode("login"), setMessage("GÃ¶nderileri beÄŸenmek iÃ§in giriÅŸ yapÄ±n veya Ã¼ye olun."), setShowAuthModal(true))}
              disabled={!!busyLikes[post.id]}
            >
              {post.liked ? "â¤ï¸ BeÄŸenildi" : "ğŸ¤ BeÄŸen"} ({post.likes})
            </button>
            <button
              type="button"
              onClick={() => user
                ? setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                : (setMode("login"), setMessage("YorumlarÄ± gÃ¶rÃ¼ntÃ¼lemek ve yazmak iÃ§in giriÅŸ yapÄ±n."), setShowAuthModal(true))
              }
            >
              ğŸ’¬ Yorum ({post.comments.length})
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
              ? "ğŸ‘¥ Sadece ArkadaÅŸlarÄ±m"
              : "ğŸŒ Herkese AÃ§Ä±k"}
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
                    ğŸ—‘ï¸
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
                GÃ¶nder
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
                  title="KiÅŸilere dÃ¶n"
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
                  â†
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
                    : "ğŸº Mesajlar"}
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
                    title="Mesaj silme seÃ§enekleri"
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
                    {dockDeleteMode ? "âœ•" : "âœ‚ï¸ Sil"}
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
                    ğŸ—‘ï¸
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setDockOpen(false)}
                aria-label="Sohbet panelini kÃ¼Ã§Ã¼lt"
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
                â€”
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
                  HenÃ¼z arkadaÅŸÄ±n bulunmuyor.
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
                    Mesajlar yÃ¼kleniyor...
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
                    HenÃ¼z mesaj yok.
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
                            {isMine && msg.read_at ? " âœ“âœ“" : ""}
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
                  {dockSending ? "..." : "GÃ¶nder"}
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
          <span>ğŸ’¬</span>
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
            {dockOpen ? "â–¾" : "â–´"}
          </span>
        </span>
      </button>
    </div>
  );
 
  const saveSettingsPassword = async (e) => {
    e.preventDefault();
    if (!user?.email) {
      setMessage("Hesap e-posta adresi bulunamadÄ±. LÃ¼tfen yeniden giriÅŸ yapÄ±n.");
      return;
    }
    if (!settingsCurrentPassword) {
      setMessage("Åifre deÄŸiÅŸtirmek iÃ§in mevcut ÅŸifreni girmelisin.");
      return;
    }
    if (settingsNewPassword.length < 6) {
      setMessage("Yeni ÅŸifre en az 6 karakter olmalÄ±dÄ±r.");
      return;
    }
    if (settingsNewPassword !== settingsConfirmPassword) {
      setMessage("Yeni ÅŸifreler birbiriyle eÅŸleÅŸmiyor.");
      return;
    }
    if (settingsCurrentPassword === settingsNewPassword) {
      setMessage("Yeni ÅŸifren mevcut ÅŸifrenle aynÄ± olamaz.");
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
        setMessage("Mevcut ÅŸifren hatalÄ±. Åifren deÄŸiÅŸtirilmedi. Åifreni hatÄ±rlamÄ±yorsan â€˜Åifremi Unuttumâ€™ seÃ§eneÄŸini kullan.");
        return;
      }
      if (authData?.user?.id !== user.id) {
        setMessage("Hesap doÄŸrulamasÄ± baÅŸarÄ±sÄ±z oldu. GÃ¼venlik nedeniyle ÅŸifre deÄŸiÅŸtirilmedi.");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: settingsNewPassword });
      if (error) throw error;
      setSettingsCurrentPassword("");
      setSettingsNewPassword("");
      setSettingsConfirmPassword("");
      setMessage("Mevcut ÅŸifren doÄŸrulandÄ±. Yeni ÅŸifren baÅŸarÄ±yla gÃ¼ncellendi.");
    } catch (error) {
      setMessage("Åifre gÃ¼ncellenemedi: " + error.message);
    } finally {
      setSettingsSaving(false);
    }
  };
 
  const handleSettingsPasswordReset = async () => {
    if (!user?.email) {
      setMessage("Hesap e-posta adresi bulunamadÄ±. LÃ¼tfen destek alÄ±n.");
      return;
    }
    setSettingsSaving(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setMessage(`Åifre sÄ±fÄ±rlama baÄŸlantÄ±sÄ± ${user.email} adresine gÃ¶nderildi. E-postandaki baÄŸlantÄ±yÄ± aÃ§arak yeni ÅŸifre belirleyebilirsin.`);
    } catch (error) {
      setMessage("Åifre sÄ±fÄ±rlama baÄŸlantÄ±sÄ± gÃ¶nderilemedi: " + error.message);
    } finally {
      setSettingsSaving(false);
    }
  };
 
  const saveDefaultPostVisibility = (visibility) => {
    setDefaultPostVisibility(visibility);
    setPostVisibility(visibility);
    try {
      if (user?.id) window.localStorage.setItem(`daskup_post_visibility_${user.id}`, visibility);
      setMessage("VarsayÄ±lan paylaÅŸÄ±m gÃ¶rÃ¼nÃ¼rlÃ¼ÄŸÃ¼n kaydedildi.");
    } catch (error) {
      setMessage("Tercih kaydedilemedi: " + error.message);
    }
  };
 
  const getPostLink = (postId) => `${SITE_ORIGIN}/#gonderi-${encodeURIComponent(postId)}`;
 
  const copyPostLink = async (postId) => {
    const link = getPostLink(postId);
    try {
      await navigator.clipboard.writeText(link);
      setMessage("GÃ¶nderi baÄŸlantÄ±sÄ± kopyalandÄ±.");
    } catch (error) {
      window.prompt("GÃ¶nderi baÄŸlantÄ±sÄ±nÄ± kopyalayÄ±n:", link);
    }
    setOpenMenu(null);
  };
 
  const openPostReport = (post) => {
    setReportTarget(getPostLink(post.id));
    setReportReason("TerÃ¶r / Åiddet");
    setReportDescription("");
    setReportFeedback("");
    setSettingsTab("ÅikÃ¢yet Et");
    setSettingsDrawerOpen(true);
    setOpenMenu(null);
  };
 
  const getReportStatusLabel = (status) =>
    ({
      received: "Yeni ÅŸikÃ¢yet",
      reviewing: "Ä°nceleniyor",
      accepted: "Kabul edildi",
      rejected: "Reddedildi",
    }[status] || status || "Yeni ÅŸikÃ¢yet");
 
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
      console.error("ÅikÃ¢yet geÃ§miÅŸi alÄ±namadÄ±:", error);
      setMyReportsError("ÅikÃ¢yet geÃ§miÅŸi yÃ¼klenemedi. reports tablosunun SELECT RLS politikasÄ±nÄ± kontrol edin. " + error.message);
    } finally {
      setMyReportsLoading(false);
    }
  };
 
  const submitReport = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!reportTarget.trim() || !reportDescription.trim()) {
      setReportFeedback("LÃ¼tfen ilgili hesap/iÃ§erik alanÄ±nÄ± ve aÃ§Ä±klamayÄ± doldurun.");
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
      setReportFeedback("ÅikÃ¢yetiniz alÄ±ndÄ±. ÅikÃ¢yetlerim bÃ¶lÃ¼mÃ¼nden durumunu takip edebilirsiniz.");
      setReportTarget("");
      setReportDescription("");
      await loadMyReports();
    } catch (error) {
      console.error("ÅikÃ¢yet gÃ¶nderilemedi:", error);
      setReportFeedback("ÅikÃ¢yet kaydedilemedi. reports tablosunun alanlarÄ±nÄ± ve RLS izinlerini kontrol edin. " + error.message);
    } finally {
      setReportSending(false);
    }
  };
 
  const communityRulesContent = (
    <div className="about-content">
      <h1>Topluluk KurallarÄ± ve YaptÄ±rÄ±mlar</h1>
      <p>Ã‡EÃ‡EN DASKÃœP; Ã‡eÃ§en kÃ¼ltÃ¼rÃ¼nÃ¼ merkeze alan, farklÄ± kÃ¼ltÃ¼rleri dostluk ve dayanÄ±ÅŸma etrafÄ±nda buluÅŸturan bir topluluk platformudur. TÃ¼m Ã¼yelerimizden ve ziyaretÃ§ilerimizden topluluk kurallarÄ±na uygun, saygÄ±lÄ± bir iletiÅŸim ortamÄ±nÄ±n oluÅŸmasÄ±na katkÄ± saÄŸlamalarÄ±nÄ± bekleriz. KurallarÄ±mÄ±z Ã¼yelik Ã¶ncesinde de herkesin incelemesine aÃ§Ä±ktÄ±r.</p>
      <h2>1. DavranÄ±ÅŸ kurallarÄ±</h2>
      <ol>
        <li><strong>SaygÄ±lÄ± iletiÅŸim:</strong> Hakaret, aÅŸaÄŸÄ±lama, tehdit, taciz, zorbalÄ±k ve hedef gÃ¶sterme yasaktÄ±r.</li>
        <li><strong>Nefret sÃ¶ylemi ve ayrÄ±mcÄ±lÄ±k:</strong> KÃ¶ken, kimlik veya kiÅŸisel Ã¶zellikler Ã¼zerinden nefret ve ayrÄ±mcÄ±lÄ±k iÃ§eren iÃ§eriklere izin verilmez.</li>
        <li><strong>Åiddet ve istismar:</strong> Åiddeti teÅŸvik, terÃ¶r propagandasÄ±, tehdit, cinsel istismar veya istismarÄ± normalleÅŸtiren iÃ§erikler yasaktÄ±r.</li>
        <li><strong>Cinsel iÃ§erik:</strong> Pornografik, aÃ§Ä±k cinsel veya rÄ±za dÄ±ÅŸÄ± mahrem iÃ§erikler paylaÅŸÄ±lamaz.</li>
        <li><strong>Spam, dolandÄ±rÄ±cÄ±lÄ±k ve sahte hesap:</strong> YanÄ±ltÄ±cÄ± kimlik, kimliÄŸe bÃ¼rÃ¼nme, tekrarlanan istenmeyen reklam, dolandÄ±rÄ±cÄ±lÄ±k ve kÃ¶tÃ¼ye kullanÄ±m yasaktÄ±r.</li>
        <li><strong>Gizlilik:</strong> BaÅŸka kiÅŸilerin adres, telefon, Ã¶zel fotoÄŸraf veya yazÄ±ÅŸmalarÄ± izinsiz yayÄ±mlanamaz.</li>
        <li><strong>KÃ¼ltÃ¼rel mirasa saygÄ±:</strong> Ã‡eÃ§en tarihine, kÃ¼ltÃ¼rÃ¼ne ve topluluk Ã¼yelerine yÃ¶nelik paylaÅŸÄ±mlarda saygÄ± ve iyi niyet gÃ¶zetilmelidir.</li>
        <li><strong>Platform gÃ¼venliÄŸi:</strong> GÃ¼venlik Ã¶nlemlerini aÅŸmaya, hesaplara izinsiz eriÅŸmeye veya platformun iÅŸleyiÅŸini bozmaya yÃ¶nelik davranÄ±ÅŸlar yasaktÄ±r.</li>
      </ol>
      <h2>2. YaptÄ±rÄ±m tÃ¼rleri</h2>
      <ul>
        <li><strong>UyarÄ±:</strong> Ä°hlalin niteliÄŸi daha hafifse veya ilk kez gerÃ§ekleÅŸmiÅŸse Ã¼yeye kural ihlali bildirilir.</li>
        <li><strong>1 gÃ¼nlÃ¼k kÄ±sÄ±tlama:</strong> Tekrarlanan dÃ¼ÅŸÃ¼k dÃ¼zeyli ihlallerde Ã¼yenin platformdaki etkileÅŸimleri 1 gÃ¼n sÃ¼reyle kÄ±sÄ±tlanabilir.</li>
        <li><strong>7 gÃ¼nlÃ¼k kÄ±sÄ±tlama:</strong> UyarÄ±ya raÄŸmen devam eden veya daha belirgin zarar oluÅŸturan davranÄ±ÅŸlarda uygulanabilir.</li>
        <li><strong>30 gÃ¼nlÃ¼k kÄ±sÄ±tlama:</strong> AÄŸÄ±r nitelikteki ihlallerde veya tekrarlanan ihlallerde uygulanabilir.</li>
        <li><strong>1 yÄ±llÄ±k kÄ±sÄ±tlama:</strong> Ã‡ok aÄŸÄ±r, sÃ¼reklilik gÃ¶steren veya topluluk gÃ¼venliÄŸini ciddi biÃ§imde etkileyen ihlallerde uygulanabilir.</li>
        <li><strong>KalÄ±cÄ± engelleme:</strong> Åiddet tehdidi, istismar, ciddi taciz, dolandÄ±rÄ±cÄ±lÄ±k, gÃ¼venliÄŸe yÃ¶nelik aÄŸÄ±r saldÄ±rÄ±lar veya aÄŸÄ±r ve tekrarlanan ihlallerde hesabÄ±n kalÄ±cÄ± olarak kapatÄ±lmasÄ± uygulanabilir.</li>
      </ul>
      <h2>3. Hangi durumda hangi ceza uygulanÄ±r?</h2>
      <p>YaptÄ±rÄ±m belirlenirken ihlalin aÄŸÄ±rlÄ±ÄŸÄ±, kasÄ±t, tekrar durumu, ortaya Ã§Ä±kan zarar, Ã¼yeye daha Ã¶nce uyarÄ± verilip verilmediÄŸi ve topluluk gÃ¼venliÄŸine etkisi birlikte deÄŸerlendirilir. Ã–rneÄŸin:</p>
      <ul>
        <li>Ä°lk kez gerÃ§ekleÅŸen, sÄ±nÄ±rlÄ± etkili nezaketsiz davranÄ±ÅŸ: genellikle uyarÄ±.</li>
        <li>UyarÄ±dan sonra devam eden hakaret, spam veya rahatsÄ±z edici davranÄ±ÅŸ: 1 veya 7 gÃ¼nlÃ¼k kÄ±sÄ±tlama.</li>
        <li>Tekrarlanan taciz, hedef gÃ¶sterme, dolandÄ±rÄ±cÄ±lÄ±k giriÅŸimi veya ciddi gizlilik ihlali: 30 gÃ¼nlÃ¼k ya da 1 yÄ±llÄ±k kÄ±sÄ±tlama.</li>
        <li>AÄŸÄ±r tehdit, istismar, ÅŸiddeti teÅŸvik, ciddi gÃ¼venlik ihlali veya aÄŸÄ±r ve tekrarlanan ihlaller: kalÄ±cÄ± engelleme.</li>
      </ul>
      <p><strong>Ã–nemli:</strong> Bu Ã¶rnekler otomatik ve deÄŸiÅŸmez bir ceza tarifesi deÄŸildir. YÃ¶netim, olayÄ±n koÅŸullarÄ±na gÃ¶re daha hafif veya daha aÄŸÄ±r bir yaptÄ±rÄ±m seÃ§ebilir. Gerekli durumlarda hukuka aykÄ±rÄ± iÃ§erikler ilgili mercilere bildirilebilir.</p>
      <h2>4. ÅikÃ¢yet ve inceleme</h2>
      <p>Kurallara aykÄ±rÄ± olduÄŸunu dÃ¼ÅŸÃ¼ndÃ¼ÄŸÃ¼nÃ¼z hesap veya iÃ§erikleri Ayarlar bÃ¶lÃ¼mÃ¼nden bildirebilirsiniz. ÅikÃ¢yetler yÃ¶netim tarafÄ±ndan incelenir. ÅikÃ¢yet sahibine inceleme sonucu, hakkÄ±nda iÅŸlem yapÄ±lan Ã¼yeye ise uygulanan yaptÄ±rÄ±m ve gerekÃ§esi bildirim yoluyla iletilir. ÅikÃ¢yet gÃ¶ndermek, bildirimin mutlaka kabul edileceÄŸi anlamÄ±na gelmez.</p>
      <p>Platformu kullanmaya devam eden Ã¼yeler bu kurallara uymayÄ± kabul eder. Kurallar, topluluÄŸun ihtiyaÃ§larÄ±na gÃ¶re gÃ¼ncellenebilir.</p>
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
          <h2 style={{ margin: 0, color: "#173b2b" }}>âš™ï¸ Ayarlar</h2>
          <button type="button" onClick={() => setSettingsDrawerOpen(false)} aria-label="AyarlarÄ± kapat" style={{ border: 0, background: "#f2f5f3", borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 18 }}>âœ•</button>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
          {["Hesap", "Gizlilik", "ÅikÃ¢yet Et", "ÅikÃ¢yetlerim", "Kurallar"].map((tab) => (
            <button key={tab} type="button" className={`settings-tab-btn ${settingsTab === tab ? "active" : ""}`} onClick={() => { setSettingsTab(tab); setReportFeedback(""); if (tab === "ÅikÃ¢yetlerim") loadMyReports(); }}>{tab}</button>
          ))}
        </div>
        {settingsTab === "Hesap" && (
          <div>
            <h3>Hesap Bilgileri</h3>
            <p><strong>Ad-soyad:</strong> {`${profile?.first_name || user?.user_metadata?.first_name || ""} ${profile?.last_name || user?.user_metadata?.last_name || ""}`.trim() || "BelirtilmemiÅŸ"}</p>
            <p><strong>KullanÄ±cÄ± adÄ±:</strong> @{profile?.username || user?.user_metadata?.username || "kullanÄ±cÄ±"}</p>
            <p><strong>E-posta:</strong> {user?.email || "â€”"}</p>
            <hr />
            <h3>Åifre DeÄŸiÅŸtir</h3>
            <form onSubmit={saveSettingsPassword} style={{ display: "grid", gap: 10 }}>
              <input type="password" value={settingsCurrentPassword} onChange={(e) => setSettingsCurrentPassword(e.target.value)} placeholder="Mevcut ÅŸifren" autoComplete="current-password" required />
              <input type="password" value={settingsNewPassword} onChange={(e) => setSettingsNewPassword(e.target.value)} placeholder="Yeni ÅŸifre (en az 6 karakter)" minLength={6} autoComplete="new-password" required />
              <input type="password" value={settingsConfirmPassword} onChange={(e) => setSettingsConfirmPassword(e.target.value)} placeholder="Yeni ÅŸifreyi tekrar girin" minLength={6} autoComplete="new-password" required />
              <button type="submit" disabled={settingsSaving} className="settings-primary-btn">{settingsSaving ? "DoÄŸrulanÄ±yor ve gÃ¼ncelleniyor..." : "Åifreyi GÃ¼ncelle"}</button>
            </form>
            <button type="button" onClick={handleSettingsPasswordReset} disabled={settingsSaving} className="settings-action-btn" style={{ marginTop: 10 }}>
              Åifremi Unuttum
            </button>
            <p style={{ fontSize: 12, color: "#66736b", marginTop: 6 }}>Mevcut ÅŸifreni hatÄ±rlamÄ±yorsan kayÄ±tlÄ± e-posta adresine ÅŸifre sÄ±fÄ±rlama baÄŸlantÄ±sÄ± gÃ¶nderebilirsin.</p>
            <hr />
            <h3>TarayÄ±cÄ± Bildirimleri</h3>
            <p>Ä°zin durumu: <strong>{notificationPermission === "granted" ? "Ä°zin verildi" : notificationPermission === "denied" ? "Engellendi" : notificationPermission === "default" ? "HenÃ¼z karar verilmedi" : "Bu tarayÄ±cÄ± desteklemiyor"}</strong></p>
            <button type="button" onClick={requestBrowserNotificationPermission} disabled={notificationPermission === "unsupported" || notificationPermission === "granted"} className="settings-action-btn">Bildirim Ä°znini Kontrol Et / Ä°zin Ver</button>
          </div>
        )}
        {settingsTab === "Gizlilik" && (
          <div>
            <h3>VarsayÄ±lan PaylaÅŸÄ±m GÃ¶rÃ¼nÃ¼rlÃ¼ÄŸÃ¼</h3>
            <p>Yeni gÃ¶nderilerinde baÅŸlangÄ±Ã§ta kullanÄ±lacak gÃ¶rÃ¼nÃ¼rlÃ¼ÄŸÃ¼ seÃ§.</p>
            <div style={{ display: "grid", gap: 10 }}>
              <button type="button" onClick={() => saveDefaultPostVisibility("public")} className="settings-action-btn" style={{ padding: 12, textAlign: "left", border: defaultPostVisibility === "public" ? "2px solid #173b2b" : "1px solid #dce5de", background: defaultPostVisibility === "public" ? "#eef5f0" : "#fff" }}>ğŸŒ Herkese AÃ§Ä±k {defaultPostVisibility === "public" ? "âœ“" : ""}</button>
              <button type="button" onClick={() => saveDefaultPostVisibility("friends")} className="settings-action-btn" style={{ padding: 12, textAlign: "left", border: defaultPostVisibility === "friends" ? "2px solid #173b2b" : "1px solid #dce5de", background: defaultPostVisibility === "friends" ? "#eef5f0" : "#fff" }}>ğŸ‘¥ Sadece ArkadaÅŸlarÄ±m {defaultPostVisibility === "friends" ? "âœ“" : ""}</button>
            </div>
            <hr />
            <h3>Aktiflik Bilgisi</h3>
            <p>Ã‡evrimiÃ§i ve son gÃ¶rÃ¼lme bilgileri ÅŸu anda platform genelinde standart olarak aÃ§Ä±k tutulmaktadÄ±r. Bu ayar henÃ¼z kullanÄ±cÄ± bazÄ±nda deÄŸiÅŸtirilememektedir.</p>
          </div>
        )}
        {settingsTab === "ÅikÃ¢yet Et" && (
          <div>
            <h3>Hesap veya Ä°Ã§erik Bildir</h3>
            <form onSubmit={submitReport} style={{ display: "grid", gap: 10 }}>
              <label>ÅikÃ¢yet edilen hesap veya gÃ¶nderi baÄŸlantÄ±sÄ±</label>
              <input value={reportTarget} onChange={(e) => setReportTarget(e.target.value)} placeholder="@kullanÄ±cÄ± veya gÃ¶nderi baÄŸlantÄ±sÄ±" required />
              <small style={{ color: "#66736b" }}>Bir gÃ¶nderinin menÃ¼sÃ¼nden â€œÅikÃ¢yet Etâ€ seÃ§ersen baÄŸlantÄ± bu alana otomatik eklenir. Hesap ÅŸikÃ¢yetlerinde kullanÄ±cÄ± adÄ±nÄ± yazabilirsin.</small>
              <label>ÅikÃ¢yet nedeni</label>
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                {["TerÃ¶r / Åiddet", "Cinsel Ä°stismar", "Pornografik Ä°Ã§erik", "Taciz / Hakaret / KÃ¼fÃ¼r", "Nefret SÃ¶ylemi", "Spam / Sahte Hesap"].map((reason) => <option key={reason} value={reason}>{reason}</option>)}
              </select>
              <label>AÃ§Ä±klama</label>
              <textarea value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} rows={5} placeholder="ÅikÃ¢yetinizin nedenini aÃ§Ä±klayÄ±n..." required />
              <button type="submit" disabled={reportSending} className="settings-primary-btn">{reportSending ? "GÃ¶nderiliyor..." : "ÅikÃ¢yeti GÃ¶nder"}</button>
            </form>
            {reportFeedback && <p role="status" className="auth-message">{reportFeedback}</p>}
          </div>
        )}
        {settingsTab === "ÅikÃ¢yetlerim" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <h3>ÅikÃ¢yet GeÃ§miÅŸim</h3>
              <button type="button" onClick={loadMyReports} disabled={myReportsLoading} className="settings-action-btn" style={{ padding: "7px 10px" }}>{myReportsLoading ? "YÃ¼kleniyor..." : "Yenile"}</button>
            </div>
            <p style={{ color: "#66736b", fontSize: 13 }}>YalnÄ±zca kendi gÃ¶nderdiÄŸin ÅŸikÃ¢yetleri ve gÃ¼ncel durumlarÄ±nÄ± gÃ¶rebilirsin.</p>
            {myReportsError && <p role="alert" className="auth-message">{myReportsError}</p>}
            {myReportsLoading ? <p>ÅikÃ¢yetlerin yÃ¼kleniyor...</p> : myReports.length === 0 ? <p>HenÃ¼z gÃ¶nderilmiÅŸ bir ÅŸikÃ¢yetin bulunmuyor.</p> : (
              <div style={{ display: "grid", gap: 12 }}>
                {myReports.map((report) => (
                  <article key={report.id} style={{ border: "1px solid #dce5de", borderRadius: 12, padding: 12, background: "#fbfdfb" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong>{report.reason}</strong>
                      <span style={{ borderRadius: 999, padding: "5px 9px", ...getReportStatusBadgeStyle(report.status), fontSize: 12, fontWeight: 700 }}>{getReportStatusLabel(report.status)}</span>
                    </div>
                    <p style={{ margin: "8px 0", fontSize: 13, overflowWrap: "anywhere" }}><strong>Hesap / iÃ§erik:</strong> {report.target}</p>
                    <p style={{ margin: "8px 0", fontSize: 13 }}>{report.description}</p>
                    <small style={{ color: "#66736b" }}>GÃ¶nderilme: {report.created_at ? new Date(report.created_at).toLocaleString("tr-TR") : "â€”"}</small>
                    {report.updated_at && report.updated_at !== report.created_at && <small style={{ display: "block", color: "#66736b", marginTop: 3 }}>Son gÃ¼ncelleme: {new Date(report.updated_at).toLocaleString("tr-TR")}</small>}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
        {settingsTab === "Kurallar" && (
          <div>
            <h3>Topluluk KurallarÄ±</h3>
            <ul><li>SaygÄ±lÄ± ve ayrÄ±mcÄ±lÄ±ktan uzak iletiÅŸim kurun.</li><li>Åiddet, istismar ve pornografik iÃ§erik paylaÅŸmayÄ±n.</li><li>Spam, sahte hesap ve dolandÄ±rÄ±cÄ±lÄ±ktan kaÃ§Ä±nÄ±n.</li><li>BaÅŸkalarÄ±nÄ±n gizliliÄŸine ve kÃ¼ltÃ¼rel deÄŸerlere saygÄ± gÃ¶sterin.</li></ul>
            <button type="button" className="settings-primary-btn" onClick={() => { setSettingsDrawerOpen(false); navigateToPath("/topluluk-kurallari"); }}>TÃ¼m Topluluk KurallarÄ±nÄ± GÃ¶rÃ¼ntÃ¼le</button>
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
              ğŸ˜ï¸ {activeVillageModal.name} KÃ¶yÃ¼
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
              âœ• Kapat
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
              <strong>KaynakÃ§a:</strong> {activeVillageModal.source}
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
              ğŸ›ï¸ {activeCultureModal.name}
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
              âœ• Kapat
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
              <strong>KaynakÃ§a:</strong> {activeCultureModal.source}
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
            âœ• Kapat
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
          <h2>KÃ¶ylerimiz</h2>
          <p>
            KÃ¶ylerimizi keÅŸfedin, kÃ¼ltÃ¼rÃ¼mÃ¼zÃ¼ ve ortak deÄŸerlerimizi yaÅŸatÄ±n.
          </p>
          {villageNoticeBox}
          <div className="koyler-grid">
            {VILLAGES_DATA.map((village, index) => (
              <div
                className="koy-card"
                key={index}
                onClick={() => openVillageDetail(village)}
              >
                <div className="koy-card-image">ğŸ“·</div>
                <h3>{village.name}</h3>
                <p>
                  {village.district} / {village.province}
                </p>
                <span>KÃ¶yÃ¼ Ä°ncele â†’</span>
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
          <div>ğŸ›¡ï¸</div>
          <h2>Yetkisiz EriÅŸim</h2>
          <p>Ã‡EÃ‡EN DASKÃœP YÃ¶netici Paneli yalnÄ±zca yetkili yÃ¶neticilere aÃ§Ä±ktÄ±r.</p>
          <button type="button" onClick={() => setActivePage("AkÄ±ÅŸ")}>
            Ana AkÄ±ÅŸa DÃ¶n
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
              ğŸ›¡ï¸ Ã‡EÃ‡EN DASKÃœP YÃ¶netici Paneli
            </h2>
            <p style={{ margin: "4px 0 0", color: "#54655c", fontSize: "0.9rem" }}>
              Gelen ÅŸikÃ¢yetleri inceleyin, durumlarÄ±nÄ± gÃ¼ncelleyin ve Ã¼ye profillerine geÃ§in.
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
            {adminReportsLoading ? "Yenileniyor..." : "ğŸ”„ Listeyi Yenile"}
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
              label: `Aktif ÅŸikÃ¢yetler (${adminReports.filter((r) => ["received", "reviewing"].includes(r.status)).length})`,
            },
            {
              key: "resolved",
              label: `SonuÃ§landÄ±rÄ±lanlar (${adminReports.filter((r) => ["accepted", "rejected"].includes(r.status)).length})`,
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
                ğŸ“„ ÅikÃ¢yet DetayÄ±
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
                  âœ• Kapat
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
                <strong>ÅikÃ¢yet Eden:</strong>{" "}
                {selectedAdminReport.reporter_profile?.username
                  ? `@${selectedAdminReport.reporter_profile.username}`
                  : selectedAdminReport.reporter_id || "â€”"}
              </div>
              <div>
                <strong>OluÅŸturulma:</strong>{" "}
                {selectedAdminReport.created_at
                  ? new Date(selectedAdminReport.created_at).toLocaleString("tr-TR")
                  : "â€”"}
              </div>
              {selectedAdminReport.updated_at && (
                <div>
                  <strong>Son GÃ¼ncelleme:</strong>{" "}
                  {new Date(selectedAdminReport.updated_at).toLocaleString("tr-TR")}
                </div>
              )}
              <div style={{ marginTop: "6px" }}>
                <strong>AÃ§Ä±klama:</strong>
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
                  ğŸ” Ä°ncelemeye Al
                </button>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => openSanctionDialog(selectedAdminReport)}
                  style={ACCEPT_BTN_STYLE}
                >
                  âš–ï¸ Ceza Ver ve Kabul Et
                </button>
                <button
                  type="button"
                  disabled={adminActionBusyId === selectedAdminReport.id}
                  onClick={() => updateAdminReportStatus(selectedAdminReport.id, "rejected")}
                  style={REJECT_BTN_STYLE}
                >
                  âŒ Reddet
                </button>
              </>}
              { ["accepted", "rejected"].includes(selectedAdminReport.status) && (
                <p style={{ margin: 0, color: "#52645a", fontWeight: 600 }}>Bu ÅŸikÃ¢yet sonuÃ§landÄ±rÄ±ldÄ±; karar kilitlendi.</p>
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
                ğŸ‘¤ ÅikÃ¢yet Edilen Ãœyenin Profiline Git
              </button>
            </div>
          </section>
        )}
 
        <div className="post-card">
          <h3 style={{ marginTop: 0, color: "#173b2b" }}>
            ğŸ“‹ Gelen ÅikÃ¢yetler ({filteredAdminReports.length})
          </h3>
 
          {adminReportsLoading ? (
            <p>ÅikÃ¢yetler yÃ¼kleniyor...</p>
          ) : filteredAdminReports.length === 0 ? (
            <p style={{ color: "#68746c" }}>
              SeÃ§ili filtrede ÅŸikÃ¢yet bulunmuyor.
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
                          : "â€”"}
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
                          ğŸ” Detay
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
                          Ä°ncelemeye Al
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
                          ğŸ‘¤ Profil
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
              <button type="button" disabled={adminReportPage === 0} onClick={() => setAdminReportPage((p) => Math.max(0, p - 1))}>â† Ã–nceki</button>
              <span>{adminReportPage + 1} / {adminReportPageCount}</span>
              <button type="button" disabled={adminReportPage + 1 >= adminReportPageCount} onClick={() => setAdminReportPage((p) => Math.min(adminReportPageCount - 1, p + 1))}>Sonraki â†’</button>
            </div>
          )}
        </div>
 
        <div className="post-card">
          <h3 style={{ marginTop: 0, color: "#173b2b" }}>
            ğŸ•’ ÅikÃ¢yet GeÃ§miÅŸi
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
              placeholder="@kullanÄ±cÄ± veya hedef baÄŸlantÄ±sÄ±na gÃ¶re geÃ§miÅŸ ara..."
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
              Bu kriterle eÅŸleÅŸen geÃ§miÅŸ ÅŸikÃ¢yet kaydÄ± bulunamadÄ±.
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
                      {item.target} â€” {item.reason}
                    </div>
                    <small style={{ color: "#68746c" }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString("tr-TR")
                        : "â€”"}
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
                  <h3 id="sanction-modal-title">âš–ï¸ ÅikÃ¢yeti Kabul Et ve Ceza Uygula</h3>
                  <p>Hedef: {sanctionModalReport.target}</p>
                </div>
                <button type="button" className="sanction-close-btn" onClick={() => setSanctionModalReport(null)} disabled={sanctionSubmitting}>âœ•</button>
              </div>
 
              <label htmlFor="sanction-type">Uygulanacak iÅŸlem</label>
              <select id="sanction-type" value={sanctionType} onChange={(e) => setSanctionType(e.target.value)} disabled={sanctionSubmitting}>
                <option value="warning">UyarÄ±</option>
                <option value="1_day">1 gÃ¼n kÄ±sÄ±tlama</option>
                <option value="7_days">7 gÃ¼n kÄ±sÄ±tlama</option>
                <option value="30_days">30 gÃ¼n kÄ±sÄ±tlama</option>
                <option value="1_year">1 yÄ±l kÄ±sÄ±tlama</option>
                <option value="permanent">KalÄ±cÄ± engelleme</option>
              </select>
 
              <label htmlFor="sanction-reason">Ceza gerekÃ§esi</label>
              <textarea id="sanction-reason" rows={4} value={sanctionReason} onChange={(e) => setSanctionReason(e.target.value)} placeholder="Ceza gerekÃ§esini aÃ§Ä±klayÄ±n..." disabled={sanctionSubmitting} />
 
              <p className="sanction-modal-note">
                {sanctionType === "warning" && "UyarÄ± kaydedilecek ve Ã¼yenin uyarÄ± sayÄ±sÄ± bir artÄ±rÄ±lacak."}
                {sanctionType === "1_day" && "Ãœyenin etkileÅŸimleri 1 gÃ¼n boyunca kÄ±sÄ±tlanacak."}
                {sanctionType === "7_days" && "Ãœyenin etkileÅŸimleri 7 gÃ¼n boyunca kÄ±sÄ±tlanacak."}
                {sanctionType === "30_days" && "Ãœyenin etkileÅŸimleri 30 gÃ¼n boyunca kÄ±sÄ±tlanacak."}
                {sanctionType === "1_year" && "Ãœyenin etkileÅŸimleri 365 gÃ¼n boyunca kÄ±sÄ±tlanacak."}
                {sanctionType === "permanent" && "Ãœyenin hesabÄ± kalÄ±cÄ± olarak engellenecek."}
              </p>
 
              <div className="sanction-modal-actions">
                <button type="button" className="sanction-cancel-btn" onClick={() => setSanctionModalReport(null)} disabled={sanctionSubmitting}>VazgeÃ§</button>
                <button type="button" className="sanction-submit-btn" onClick={applySanctionToReport} disabled={sanctionSubmitting || !sanctionReason.trim()}>
                  {sanctionSubmitting ? "UygulanÄ±yor..." : "CezayÄ± Uygula ve ÅikÃ¢yeti Kabul Et"}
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
        <h2>Ã‡EÃ‡EN DASKÃœP</h2>
        <p>YÃ¼kleniyor...</p>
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
              alt="Ã‡EÃ‡EN DASKÃœP"
              style={{ width: "100px", height: "100px", objectFit: "contain" }}
            />
          </div>
          <h2>Yeni Åifre Belirle</h2>
          <p className="auth-description">
            HesabÄ±nÄ±z iÃ§in yeni bir ÅŸifre oluÅŸturun.
          </p>
          <form onSubmit={handleUpdatePassword} className="auth-form">
            <input
              type="password"
              placeholder="Yeni ÅŸifreniz"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
            <input
              type="password"
              placeholder="Yeni ÅŸifrenizi tekrar yazÄ±n"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              minLength={6}
              required
            />
            <button type="submit" disabled={loading} className="auth-submit">
              {loading ? "Kaydediliyor..." : "YENÄ° ÅÄ°FREMÄ° KAYDET"}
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
            justifyContent: "center",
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
            }}
          >
            <img
              src="/cecen-logo.png.png"
              alt="Ã‡EÃ‡EN DASKÃœP"
              className="social-logo-large"
            />
            <div className="social-header-title">
              <h1>Ã‡eÃ§en KÃ¼ltÃ¼rÃ¼nÃ¼ Merkezine Alan, Herkese AÃ§Ä±k Topluluk Platformu</h1>
            </div>
          </div>
        </header>
 
        {renderPublicModals()}
        {user && renderSettingsDrawer()}
        {friendListModalUser && (
          <div onClick={() => setFriendListModalUser(null)} style={{ position: "fixed", inset: 0, zIndex: 13000, background: "rgba(0,0,0,.48)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <section role="dialog" aria-modal="true" aria-label={`${friendListModalUser.name} arkadaÅŸ listesi`} onClick={(e) => e.stopPropagation()} style={{ width: "min(520px, 96vw)", maxHeight: "80vh", overflowY: "auto", background: "#fff", borderRadius: 18, padding: 20, boxShadow: "0 18px 50px rgba(0,0,0,.24)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
                <h3 style={{ margin: 0, color: "#173b2b" }}>ğŸ‘¥ {friendListModalUser.name} â€” ArkadaÅŸlarÄ±</h3>
                <button type="button" onClick={() => setFriendListModalUser(null)} aria-label="Kapat" style={{ border: 0, background: "#f1f5f2", borderRadius: 9, padding: "8px 12px", cursor: "pointer" }}>âœ•</button>
              </div>
              {friendListModalLoading ? <p>ArkadaÅŸ listesi yÃ¼kleniyor...</p> : null}
              {friendListModalError ? <p style={{ color: "#a52b25" }}>{friendListModalError}</p> : null}
              {!friendListModalLoading && !friendListModalError && friendListModalProfiles.length === 0 ? <p>HenÃ¼z kabul edilmiÅŸ arkadaÅŸlÄ±k bulunmuyor.</p> : null}
              <div style={{ display: "grid", gap: 9 }}>
                {friendListModalProfiles.map((person) => (
                  <button key={person.id} type="button" onClick={() => { setFriendListModalUser(null); openUserProfile(person.id); }} style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", border: "1px solid #e0e9e3", background: "#fbfdfb", borderRadius: 12, padding: 10, cursor: "pointer" }}>
                    {renderPersonAvatar(person, 46)}
                    <span style={{ minWidth: 0 }}><strong>{`${person.first_name || ""} ${person.last_name || ""}`.trim() || person.username || "Ãœye"}</strong><small style={{ display: "block", color: "#68746c" }}>@{person.username || "kullanÄ±cÄ±"}</small></span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
 
        <div className="social-layout">
          <aside className="social-sidebar">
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
                    alt="Profil fotoÄŸrafÄ±"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  "ğŸº"
                )}
              </div>
            </div>
            <h3>MENÃœ</h3>
            {MENU_ITEMS.map((item, index) => (
              <React.Fragment key={item.name}>
                {index === 7 && (
                  <h3 className="menu-section-title">DÄ°ÄER BÃ–LÃœMLER</h3>
                )}
                <button
                  type="button"
                  className={
                    activePage === item.name ? "side-link active" : "side-link"
                  }
                  onClick={async () => {
                    const guestPublicPages = ["AkÄ±ÅŸ", "KÃ¶ylerimiz", "KÃ¼ltÃ¼rÃ¼mÃ¼z", "HakkÄ±mÄ±zda", "Kurallar"];
                    if (!user && !guestPublicPages.includes(item.name)) {
                      setMode("login");
                      setMessage("Bu bÃ¶lÃ¼mÃ¼ kullanabilmek iÃ§in giriÅŸ yapÄ±n veya Ã¼ye olun.");
                      setShowAuthModal(true);
                      return;
                    }
                    if (item.name === "KÃ¼ltÃ¼rÃ¼mÃ¼z") {
                      navigateToPath("/kulturumuz");
                      return;
                    }
                    if (item.name === "KÃ¶ylerimiz") {
                      navigateToPath("/koylerimiz");
                      return;
                    }
                    if (item.name === "HakkÄ±mÄ±zda") {
                      navigateToPath("/hakkimizda");
                      return;
                    }
                    if (item.name === "Kurallar") {
                      navigateToPath("/topluluk-kurallari");
                      return;
                    }
                    const targetSocialPath = getMenuRoutePath(item.name, getUsername());
                    if (targetSocialPath && window.location.pathname !== targetSocialPath) {
                      window.history.pushState({}, "", targetSocialPath);
                    }
                    if (item.name === "Profilim") {
                      setViewedProfile(null);
                      setViewedProfileFriendCount(null);
                      setProfileUsernameFromUrl("");
                    }
                    setActivePage(item.name);
                    setMessage("");
                    if (item.name === "ArkadaÅŸlar") {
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
                          console.error("Bildirim izni alÄ±namadÄ±:", error);
                        }
                      }
                      fetchUnreadCount();
                    }
                  }}
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                  {!user && !["AkÄ±ÅŸ", "KÃ¶ylerimiz", "KÃ¼ltÃ¼rÃ¼mÃ¼z", "HakkÄ±mÄ±zda", "Kurallar"].includes(item.name) && (
                    <span className="guest-menu-lock" aria-label="GiriÅŸ gerekli">ğŸ”’</span>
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
            {isAdmin && (
              <button
                type="button"
                className={
                  activePage === "YÃ¶netici Paneli"
                    ? "side-link active"
                    : "side-link"
                }
                onClick={() => {
                  if (window.location.pathname !== "/yonetici-paneli") {
                    window.history.pushState({}, "", "/yonetici-paneli");
                  }
                  setActivePage("YÃ¶netici Paneli");
                  setAdminFeedback("");
                  loadAdminReports();
                }}
              >
                <span>ğŸ›¡ï¸</span>
                <span>YÃ¶netici Paneli</span>
              </button>
            )}
            {user ? (
              <>
                <button
                  type="button"
                  className="side-link"
                  onClick={() => { if (window.location.pathname !== "/ayarlar") { window.history.pushState({}, "", "/ayarlar"); } setSettingsTab("Hesap"); setSettingsDrawerOpen(true); }}
                >
                  <span>âš™ï¸</span><span>Ayarlar</span>
                </button>
                <button type="button" className="side-logout" onClick={handleLogout} disabled={loading}>
                  ğŸšª Ã‡Ä±kÄ±ÅŸ Yap
                </button>
              </>
            ) : (
              <div className="guest-sidebar-auth">
                <button type="button" className="guest-sidebar-login" onClick={() => { if (window.location.pathname !== "/giris-yap") { window.history.pushState({}, "", "/giris-yap"); } setMode("login"); setMessage(""); setShowAuthModal(true); }}>GiriÅŸ Yap</button>
                <button type="button" className="guest-sidebar-register" onClick={() => { if (window.location.pathname !== "/uye-ol") { window.history.pushState({}, "", "/uye-ol"); } setMode("register"); setMessage(""); setShowAuthModal(true); }}>Ãœye Ol</button>
                <p className="guest-sidebar-note">PaylaÅŸÄ±m yapmak, beÄŸenmek ve mesajlaÅŸmak iÃ§in giriÅŸ yapÄ±n.</p>
              </div>
            )}
          </aside>
 
          <main className="social-main">
            <div className="social-welcome">
              <h2>
                HoÅŸ geldin,{" "}
                {user
                  ? (profile?.first_name || user.user_metadata?.first_name || "Ã‡EÃ‡EN DASKÃœP Ã¼yesi")
                  : "ZiyaretÃ§i"}
                ! ğŸº
              </h2>
              <p>
                {user ? "Ã‡EÃ‡EN DASKÃœP ailesine hoÅŸ geldin. Birlikte daha gÃ¼Ã§lÃ¼yÃ¼z!" : "TopluluÄŸun herkese aÃ§Ä±k paylaÅŸÄ±mlarÄ±nÄ± keÅŸfet."}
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
                <strong>ğŸ”” {friendRequestNotice}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setFriendRequestNotice("");
                    setActivePage("ArkadaÅŸlar");
                  }}
                >
                  GÃ¶rÃ¼ntÃ¼le
                </button>
              </div>
            )}
 
            {activePage === "AkÄ±ÅŸ" && (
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
                      ğŸŒ Herkese AÃ§Ä±k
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
                      ğŸ‘¥ Sadece ArkadaÅŸlarÄ±m
                    </button>
                  </div>
 
                  <h3>ğŸº AklÄ±ndan neler geÃ§iyor?</h3>
                  <textarea
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    placeholder="Bir ÅŸeyler paylaÅŸ..."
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
                        alt="SeÃ§ilen fotoÄŸraf Ã¶nizlemesi"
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
                        âœ• KaldÄ±r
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
                      {postImageFile ? "ğŸ“· FotoÄŸrafÄ± DeÄŸiÅŸtir" : "ğŸ“· FotoÄŸraf Ekle"}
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
                        ? "FotoÄŸraf YÃ¼kleniyor..."
                        : loading
                          ? "PaylaÅŸÄ±lÄ±yor..."
                          : "ğŸ“¢ PaylaÅŸ"}
                    </button>
                  </div>
                </form> : (
                  <div className="composer-card guest-composer-prompt">
                    <h3>ğŸº TopluluÄŸa katÄ±lÄ±n</h3>
                    <p>PaylaÅŸÄ±m yapmak, fotoÄŸraf eklemek ve diÄŸer Ã¼yelerle etkileÅŸim kurmak iÃ§in giriÅŸ yapÄ±n veya Ã¼cretsiz Ã¼ye olun.</p>
                    <div className="guest-sidebar-auth">
                      <button type="button" className="guest-sidebar-login" onClick={() => { if (window.location.pathname !== "/giris-yap") { window.history.pushState({}, "", "/giris-yap"); } setMode("login"); setMessage(""); setShowAuthModal(true); }}>GiriÅŸ Yap</button>
                      <button type="button" className="guest-sidebar-register" onClick={() => { if (window.location.pathname !== "/uye-ol") { window.history.pushState({}, "", "/uye-ol"); } setMode("register"); setMessage(""); setShowAuthModal(true); }}>Ãœye Ol</button>
                    </div>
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
                      <span>ğŸŒ Topluluk</span>
                      <small>Herkesin PaylaÅŸÄ±mlarÄ±nÄ± GÃ¶r</small>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedTab("friends")}
                      className={`feed-tab-btn ${
                        feedTab === "friends" ? "active" : ""
                      }`}
                    >
                      <span>ğŸ‘¥ ArkadaÅŸlarÄ±m</span>
                      <small>Sadece ArkadaÅŸ PaylaÅŸÄ±mlarÄ±nÄ± GÃ¶r</small>
                    </button>
                  </div>}
 
                  {postsLoading && <p>GÃ¶nderiler yÃ¼kleniyor...</p>}
                  {!postsLoading && visiblePosts.length === 0 && (
                    <div className="empty-feed">
                      <span>ğŸº</span>
                      <h3>
                        {feedTab === "community"
                          ? "HenÃ¼z paylaÅŸÄ±m yok."
                          : "ArkadaÅŸlarÄ±nÄ±n henÃ¼z paylaÅŸÄ±mÄ± yok."}
                      </h3>
                      <p>
                        {feedTab === "community"
                          ? "Ä°lk paylaÅŸÄ±mÄ± sen yap!"
                          : "ArkadaÅŸlarÄ±n paylaÅŸÄ±m yaptÄ±ÄŸÄ±nda burada gÃ¶rebileceksin."}
                      </p>
                    </div>
                  )}
                  {visiblePosts.map(renderPost)}
                </div>
              </div>
            )}
 
            {activePage === "YÃ¶netici Paneli" && renderAdminPanel()}
 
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
                          alt="Profil fotoÄŸrafÄ±"
                          className="profile-avatar-image"
                        />
                      ) : (
                        <div className="profile-avatar-placeholder">ğŸº</div>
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
                      aria-label="ArkadaÅŸ listemi gÃ¶rÃ¼ntÃ¼le"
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
                      <span>ğŸ‘¥</span>
                      <span>{friendProfiles.length} ArkadaÅŸ â†’</span>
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
                        fontSize: "0.98rem",
                        cursor: "pointer",
                      }}
                    >
                      {avatarLoading
                        ? "Ä°ÅŸleniyor..."
                        : profile?.avatar_url
                          ? "ğŸ“· FotoÄŸrafÄ± DeÄŸiÅŸtir"
                          : "ğŸ“· FotoÄŸraf Ekle"}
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
                          fontSize: "0.98rem",
                          cursor: "pointer",
                        }}
                      >
                        ğŸ—‘ï¸ FotoÄŸrafÄ± KaldÄ±r
                      </button>
                    )}
                  </div>
                </div>
                <div className="feed">
                  <h3>ğŸ“¢ PaylaÅŸÄ±mlarÄ±m</h3>
                  {posts.filter((p) => p.user_id === user.id).length === 0 ? (
                    <p>HenÃ¼z bir paylaÅŸÄ±m yapmadÄ±nÄ±z.</p>
                  ) : (
                    posts
                      .filter((p) => p.user_id === user.id)
                      .map(renderPost)
                  )}
                </div>
              </div>
            )}
 
            {activePage === "ÃœyeProfili" && (
              <div className="profile-page">
                <button
                  type="button"
                  onClick={() => {
  setViewedProfile(null);
  setViewedProfileFriendCount(null);
  setProfileUsernameFromUrl("");

  if (window.location.pathname !== "/akis") {
    window.history.pushState({}, "", "/akis");
  }

  setActivePage("AkÄ±ÅŸ");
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
                  â† AkÄ±ÅŸa DÃ¶n
                </button>
                {viewedProfileLoading ? (
                  <p>Profil yÃ¼kleniyor...</p>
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
                              alt="Profil fotoÄŸrafÄ±"
                              className="profile-avatar-image"
                            />
                          ) : (
                            <div className="profile-avatar-placeholder">ğŸº</div>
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
                          aria-label="Bu Ã¼yenin arkadaÅŸ listesini gÃ¶rÃ¼ntÃ¼le"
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
                          <span>ğŸ‘¥</span>
                          <span>
                            {viewedProfileFriendCount === null
                              ? "SayÄ± yÃ¼klenemedi"
                              : `${viewedProfileFriendCount} ArkadaÅŸ â†’`}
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
                                fontSize: "0.98rem",
                                cursor: "pointer",
                              }}
                            >
                              {friendActionLoading ? "Ä°ÅŸleniyor..." : "ğŸ—‘ï¸ ArkadaÅŸÄ± Sil"}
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
                                ? "âŒ› Ä°stek gÃ¶nderildi"
                                : "âŒ› Gelen istek"}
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
                                fontSize: "0.98rem",
                                cursor: "pointer",
                              }}
                            >
                              {friendActionLoading
                                ? "GÃ¶nderiliyor..."
                                : "ï¼‹ ArkadaÅŸ Ekle"}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="feed">
                      <h3>ğŸ“¢ GÃ¶nderileri</h3>
                      {posts.filter((post) => post.user_id === viewedProfile.id)
                        .length === 0 ? (
                        <p>Bu kullanÄ±cÄ±nÄ±n henÃ¼z gÃ¶nderisi bulunmuyor.</p>
                      ) : (
                        posts
                          .filter((post) => post.user_id === viewedProfile.id)
                          .map(renderPost)
                      )}
                    </div>
                  </>
                ) : (
                  <p>Profil bilgileri bulunamadÄ±.</p>
                )}
              </div>
            )}
 
            {activePage === "Mesajlar" && (
              <div className="dm-shell">
                <div className="dm-card">
                  <h3>ğŸ’¬ Ã–zel Mesajlar</h3>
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
                    ArkadaÅŸlarÄ±ndan biriyle sohbet etmeye baÅŸla.
                  </p>
                  {friendProfiles.length === 0 ? (
                    <p>HenÃ¼z arkadaÅŸÄ±n bulunmuyor.</p>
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
                          ğŸ’¬ Mesaj GÃ¶nder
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
                            ğŸ’¬ {selectedFriend.first_name} {selectedFriend.last_name}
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
                          ğŸ—‘ï¸ Kutuyu Sil
                        </button>
                        <button
                          type="button"
                          className={`dm-toggle-delete-btn ${
                            deleteMode ? "active" : ""
                          }`}
                          onClick={() => setDeleteMode((prev) => !prev)}
                        >
                          {deleteMode ? "âœ• Ä°ptal" : "âœ‚ï¸ MesajÄ± Sil"}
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
                          â† Sohbeti Kapat
                        </button>
                      </div>
                    </div>
 
                    <div className="dm-messages-box">
                      {messagesLoading ? (
                        <p>Mesajlar yÃ¼kleniyor...</p>
                      ) : messages.length === 0 ? (
                        <p>HenÃ¼z mesaj yok. Ä°lk mesajÄ± sen gÃ¶nder!</p>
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
                                    {isMine && msg.read_at ? " âœ“âœ“" : ""}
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
                        placeholder="MesajÄ±nÄ± yaz..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                      />
                      <button
                        type="submit"
                        disabled={sendingMessage || !messageText.trim()}
                      >
                        {sendingMessage ? "..." : "ğŸ“© GÃ¶nder"}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
 
            {activePage === "ArkadaÅŸlar" && (
              <div className="friends-page">
                <div className="feed">
                  <h3>ğŸ‘¥ Ãœye Ara</h3>
                  <div className="member-search-box">
                    <input
                      type="text"
                      placeholder="KullanÄ±cÄ± adÄ± yaz..."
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
                      {searchLoading ? "AranÄ±yor..." : "ğŸ” Ara"}
                    </button>
                  </div>
                  {searchLoading && <p>Ãœyeler aranÄ±yor...</p>}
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
                                ? "âœ“ ArkadaÅŸÄ±nÄ±z"
                                : existing.requester_id === user.id
                                  ? "âŒ› Ä°stek GÃ¶nderildi"
                                  : "âŒ› Gelen Ä°stek"
                              : "â• ArkadaÅŸ Ekle"}
                          </button>
                        </div>
                      );
                    })}
                  {!searchLoading &&
                    memberSearch.trim() &&
                    searchResults.length === 0 && (
                      <p style={{ color: "#68746c" }}>Ãœye bulunamadÄ±.</p>
                    )}
                </div>
 
                <div className="feed">
                  <h3>ğŸ‘¥ ArkadaÅŸlarÄ±m</h3>
                  {friendProfiles.length === 0 ? (
                    <p>HenÃ¼z arkadaÅŸÄ±nÄ±z bulunmuyor.</p>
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
                          ğŸ—‘ï¸ ArkadaÅŸÄ± Sil
                        </button>
                      </div>
                    ))
                  )}
                </div>
 
                <div className="feed">
                  <h3>ğŸ“© Gelen ArkadaÅŸlÄ±k Ä°stekleri</h3>
                  {incomingProfiles.length === 0 ? (
                    <p>Bekleyen arkadaÅŸlÄ±k isteÄŸiniz yok.</p>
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
                  <h3>ğŸ“¨ GÃ¶nderdiÄŸim Ä°stekler</h3>
                  {friendships.filter(
                    (item) =>
                      item.requester_id === user.id && item.status === "pending"
                  ).length === 0 ? (
                    <p>Bekleyen gÃ¶nderilmiÅŸ isteÄŸiniz yok.</p>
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
                                : "Bekleyen arkadaÅŸlÄ±k isteÄŸi"}
                            </p>
                            <button
                              type="button"
                              onClick={() => cancelFriendRequest(item.id)}
                              disabled={friendActionLoading}
                            >
                              Ä°steÄŸi Ä°ptal Et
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
                  <h3>ğŸ”” Bildirimler</h3>
                  <section style={{ marginBottom: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <h4 style={{ margin: 0 }}>ğŸ“£ Hesap ve ÅŸikÃ¢yet bildirimleri</h4>
                      <button type="button" onClick={loadUserNotifications} disabled={notificationsLoading}>
                        {notificationsLoading ? "YÃ¼kleniyor..." : "Yenile"}
                      </button>
                    </div>
                    {notificationsError && <p style={{ color: "#a52b25" }}>{notificationsError}</p>}
                    {notificationsLoading && userNotifications.length === 0 ? <p>Bildirimler yÃ¼kleniyor...</p> : null}
                    {!notificationsLoading && userNotifications.length === 0 && !notificationsError ? <p>HenÃ¼z hesabÄ±na ait bir bildirim yok.</p> : null}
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
                            {!item.is_read && <button type="button" onClick={() => markNotificationRead(item.id)}>Okundu olarak iÅŸaretle</button>}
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
                    <h4>ğŸ–¥ï¸ TarayÄ±cÄ± Bildirimleri</h4>
                    <p>
                      ArkadaÅŸlÄ±k istekleri geldiÄŸinde tarayÄ±cÄ±ndan bildirim almak
                      iÃ§in izin verebilirsin.
                    </p>
                    {notificationPermission === "granted" ? (
                      <p style={{ color: "green" }}>
                        âœ… TarayÄ±cÄ± bildirimleri etkin.
                      </p>
                    ) : notificationPermission === "denied" ? (
                      <p>
                        TarayÄ±cÄ± bildirimleri engellenmiÅŸ. TarayÄ±cÄ±
                        ayarlarÄ±ndan izin vermen gerekiyor.
                      </p>
                    ) : notificationPermission === "unsupported" ? (
                      <p>Bu tarayÄ±cÄ± bildirimleri desteklemiyor.</p>
                    ) : (
                      <button
                        type="button"
                        onClick={requestBrowserNotificationPermission}
                      >
                        ğŸ”” Bildirimleri EtkinleÅŸtir
                      </button>
                    )}
                  </div>
                  <h3>ğŸ“© ArkadaÅŸlÄ±k Ä°stekleri</h3>
                  {incomingProfiles.length === 0 ? (
                    <p>Åu anda yeni bir arkadaÅŸlÄ±k isteÄŸin yok. ğŸº</p>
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
                    onClick={() => setActivePage("ArkadaÅŸlar")}
                    style={GO_FRIENDS_BTN_STYLE}
                  >
                    ğŸ‘¥ ArkadaÅŸlar SayfasÄ±na Git
                  </button>
                </div>
              </div>
            )}
 
            {activePage !== "AkÄ±ÅŸ" &&
              activePage !== "YÃ¶netici Paneli" &&
              activePage !== "Profilim" &&
              activePage !== "ArkadaÅŸlar" &&
              activePage !== "Mesajlar" &&
              activePage !== "Bildirimler" &&
              activePage !== "ÃœyeProfili" &&
              activePage !== "KÃ¼ltÃ¼rÃ¼mÃ¼z" &&
              activePage !== "KÃ¶ylerimiz" &&
              activePage !== "HakkÄ±mÄ±zda" && (
                <div className="coming-soon">
                  <div>ğŸº</div>
                  <h2>{activePage}</h2>
                  <p>Bu bÃ¶lÃ¼m Ã¼zerinde Ã§alÄ±ÅŸÄ±yoruz.</p>
                  <button type="button" onClick={() => setActivePage("AkÄ±ÅŸ")}>
                    Ana AkÄ±ÅŸa DÃ¶n
                  </button>
                </div>
              )}
            {message && <p className="auth-message">{message}</p>}
          </main>
        </div>
 
        {user && renderBottomChatDock()}
        {!user && showAuthModal && (
          <div className="guest-auth-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowAuthModal(false); }}>
            <section className="guest-auth-modal" role="dialog" aria-modal="true" aria-label="GiriÅŸ yap veya Ã¼ye ol">
              <button type="button" className="guest-auth-close" onClick={() => setShowAuthModal(false)} aria-label="Pencereyi kapat">âœ•</button>
              <div className="auth-card guest-auth-card">
                <div className="auth-icon">ğŸº</div>
                <h2>{mode === "login" ? "HoÅŸ Geldiniz" : "AramÄ±za KatÄ±l"}</h2>
                <p className="auth-description">{mode === "login" ? "HesabÄ±nÄ±za giriÅŸ yaparak topluluÄŸumuza katÄ±lÄ±n." : "Ã‡EÃ‡EN DASKÃœP ailesine Ã¼cretsiz katÄ±lÄ±n."}</p>
                <form onSubmit={handleAuth} className="auth-form">
                  {mode === "register" && <>
                    <input type="text" placeholder="AdÄ±nÄ±z" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                    <input type="text" placeholder="SoyadÄ±nÄ±z" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                    <input type="text" placeholder="KullanÄ±cÄ± adÄ± (3-20 karakter)" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} minLength={3} maxLength={20} required />
                    <small>KullanÄ±cÄ± adÄ±nÄ±z size Ã¶zel olacaktÄ±r. Ä°ngilizce harf, rakam ve alt Ã§izgi kullanabilirsiniz.</small>
                  </>}
                  <input type="email" placeholder="E-posta adresiniz" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <div className="password-field">
                    <input type={showPassword ? "text" : "password"} placeholder="Åifreniz (en az 6 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
                    <button type="button" onClick={() => setShowPassword((prev) => !prev)}>{showPassword ? "ğŸ™ˆ" : "ğŸ‘ï¸"}</button>
                  </div>
                  {mode === "register" && <div className="password-field">
                    <input type={showConfirmPassword ? "text" : "password"} placeholder="Åifrenizi tekrar girin" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} required />
                    <button type="button" onClick={() => setShowConfirmPassword((prev) => !prev)}>{showConfirmPassword ? "ğŸ™ˆ" : "ğŸ‘ï¸"}</button>
                  </div>}
                  <button type="submit" disabled={loading} className="auth-submit">{loading ? "Ä°ÅŸleniyor..." : mode === "login" ? "GÄ°RÄ°Å YAP" : "ÃœYE OL"}</button>
                </form>
                {message && <p className="auth-message">{message}</p>}
                <div className="auth-switch">
                  {mode === "login" ? "HenÃ¼z Ã¼ye deÄŸil misiniz?" : "Zaten hesabÄ±nÄ±z var mÄ±?"}
                  <button type="button" onClick={() => { setMode((prev) => prev === "login" ? "register" : "login"); setMessage(""); setPassword(""); setConfirmPassword(""); }}>{mode === "login" ? "Ãœcretsiz Ãœye Ol" : "GiriÅŸ Yap"}</button>
                </div>
                {mode === "login" && <button type="button" className="forgot-password" onClick={handlePasswordReset}>Åifremi Unuttum</button>}
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }
 
  return (
    <div className="daskup-landing">
      <aside className="daskup-flag-rail" aria-label="Ã‡eÃ§enistan BayraÄŸÄ± Åeridi">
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
            alt="Ã‡EÃ‡EN DASKÃœP Bozkurt Logosu"
            className="daskup-brand-logo"
          />
          <div className="daskup-brand-text">
            <p className="daskup-brand-subtitle">
              <span>Ã‡eÃ§en KÃ¼ltÃ¼rÃ¼nÃ¼ Merkezine Alan,</span>
              <span>Herkese AÃ§Ä±k Topluluk Platformu</span>
            </p>
          </div>
        </a>
 
        <nav className="daskup-top-nav" aria-label="Ana MenÃ¼">
          <a
            href="/koylerimiz"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/koylerimiz");
            }}
          >
            <span className="daskup-nav-icon">ğŸ˜ï¸</span>
            <span>KÃ¶ylerimiz</span>
          </a>
          <a
            href="/kulturumuz"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/kulturumuz");
            }}
          >
            <span className="daskup-nav-icon">ğŸ›ï¸</span>
            <span>KÃ¼ltÃ¼rÃ¼mÃ¼z</span>
          </a>
          <a
            href="/hakkimizda"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/hakkimizda");
            }}
          >
            <span className="daskup-nav-icon">â„¹ï¸</span>
            <span>HakkÄ±mÄ±zda</span>
          </a>
          <a
            href="/iletisim"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/iletisim");
            }}
          >
            <span className="daskup-nav-icon">âœ‰ï¸</span>
            <span>Ä°letiÅŸim</span>
          </a>
          <a
            href="/topluluk-kurallari"
            className="daskup-nav-item"
            onClick={(e) => { e.preventDefault(); navigateToPath("/topluluk-kurallari"); }}
          >
            <span className="daskup-nav-icon">ğŸ“œ</span>
            <span>Kurallar</span>
          </a>
          <a
            href="/akis"
            className="daskup-nav-item"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath("/akis");
            }}
          >
            <span className="daskup-nav-icon">ğŸŒ</span>
            <span>Sosyal Medya</span>
          </a>
          <a
            href="#giris"
            className="daskup-nav-item daskup-nav-login"
            onClick={(e) => {
              e.preventDefault();
              setShowSocialMedia(true);
              scrollToAuth("login");
            }}
          >
            <span className="daskup-nav-icon">ğŸ”</span>
            <span>GiriÅŸ Yap / Ãœye Ol</span>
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
                Ã‡EÃ‡EN DASKÃœP'E HOÅGELDÄ°NÄ°Z
              </h2>
              <p className="daskup-hero-desc">
                FarklÄ± kÃ¼ltÃ¼rlerden insanlarla tanÄ±ÅŸÄ±n, paylaÅŸÄ±mlarda bulunun,
                yeni dostluklar kurun ve arkadaÅŸlarÄ±nÄ±zÄ± ekleyin. UÃ§tan uca ÅŸifrelenmiÅŸ 
                Ã¶zel mesajlaÅŸma ile gizliliÄŸinizi koruyarak gÃ¼venle iletiÅŸim kurun.
              </p>
              <strong>FarklÄ± KÃ¶kler, Ortak Bir Gelecek!</strong>
              <p style={{ marginTop: "12px" }}>
                <a href="/topluluk-kurallari" onClick={(e) => { e.preventDefault(); navigateToPath("/topluluk-kurallari"); }} style={{ color: "#fff", textDecoration: "underline", fontWeight: 700 }}></a>
              </p>
            </div>
 
            <div className="daskup-landing-cta">
              <h3>Ã‡EÃ‡EN DASKÃœP'Ãœ KEÅFET</h3>
              <p>PaylaÅŸÄ±mlarÄ± gÃ¶rÃ¼ntÃ¼le, herkese aÃ§Ä±k profilleri keÅŸfet ve topluluÄŸumuzla tanÄ±ÅŸ.</p>
              <button type="button" onClick={() => navigateToPath("/akis")}>
                Sosyal Medyaya GeÃ§ <span>â†’</span>
              </button>
              <small>PaylaÅŸÄ±m yapmak ve mesajlaÅŸmak iÃ§in Ã¼yelik giriÅŸi gerekir.</small>
            </div>
          </div>

          <div className="daskup-photo-cards daskup-photo-cards--three">
            <div
              className="daskup-photo-card"
              style={{
                backgroundImage: `url("${encodeURI("/cecendansÄ±.webp")}")`,
              }}
              aria-label="Ã‡eÃ§en halk dansÄ±"
            />
            <div
              className="daskup-photo-card"
              style={{
                backgroundImage: `url("${encodeURI("/manzara.webp")}")`,
              }}
              aria-label="Kafkas daÄŸlarÄ± ve manzara"
            />
            <div
              className="daskup-photo-card"
              style={{
                backgroundImage: `url("${encodeURI("/seyhÅŸamil.webp")}")`,
              }}
              aria-label="Åeyh Åamil, kurt ve Ã‡eÃ§en bayraÄŸÄ±"
            />
          </div>
        </section>
      </main>
    </div>
  );
}

