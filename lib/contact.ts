import { whatsappUrl } from "@/lib/utils";

interface ContactFields {
  contactoPor: string | null;
  telefonoPrincipal: string | null;
  whatsapp: boolean;
  email: string | null;
}

/** The ways an ad can be contacted, honoring the advertiser's preference. */
export function getContactOptions(ad: ContactFields) {
  const allowsPhone = ad.contactoPor !== "email";
  const allowsEmail = ad.contactoPor !== "llamada-whatsapp";
  const phone = allowsPhone ? ad.telefonoPrincipal : null;

  return {
    whatsapp: phone && ad.whatsapp ? whatsappUrl(phone) : null,
    phone,
    call: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null,
    email: allowsEmail && ad.email ? ad.email : null,
  };
}
