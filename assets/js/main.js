document.getElementById("year").textContent=new Date().getFullYear();
// Configure the commercial WhatsApp number before publishing (international digits only).
const WHATSAPP_NUMBER="";
const cta=document.getElementById("whatsapp");
if(WHATSAPP_NUMBER){const msg=encodeURIComponent("Olá! Gostaria de solicitar uma cotação das soluções ECUPRO.");cta.href="https://wa.me/"+WHATSAPP_NUMBER+"?text="+msg;}