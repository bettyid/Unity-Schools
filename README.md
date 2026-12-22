# Unity Schools, Sango Ota

Production website: https://unity-schools.vercel.app

The Home of Success — Preschool, Primary and Secondary School in Sango Ota, Ifo, Ogun State. Creche to SS3, 29 Liberty Ave, Ota, Ogun. WhatsApp/phone 0803 656 1110.

Pages: index.html (home), enroll.html (enrollment form to WhatsApp), book.html (book a session).

Binary assets (hero video, photos, fonts) are stored as base64 text under assets-b64/ because the push route is UTF-8 only; Vercel runs decode-assets.js at build time to restore them under assets/. Photos are licensed stock to replace with school photos when supplied.
