# Sharing files
`shareFile(file)` uses the device/browser native share sheet when file sharing is supported. On supported mobile devices, the user can select WhatsApp and attach the actual HTML/PDF/JPG file. On browsers without file sharing, the file is downloaded so the user can attach it manually.

`openWhatsAppShare()` opens WhatsApp with text/link only. WhatsApp's `wa.me` URL does not support silently attaching local files. Do not claim an attachment was sent unless the native share sheet reports completion.
