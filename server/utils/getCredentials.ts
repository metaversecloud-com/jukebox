import { Credentials } from "../types";

export const getCredentials = (query: any): Credentials => {
  const requiredFields = ["interactiveNonce", "interactivePublicKey", "urlSlug", "visitorId"];
  const missingFields = requiredFields.filter((variable) => !query[variable]);
  if (missingFields.length > 0) {
    // Happens when the app is opened outside a Topia iframe. A bad request, not a server failure.
    throw Object.assign(new Error(`Missing required body parameters: ${missingFields.join(", ")}`), {
      status: 400,
      expected: true,
    });
  }

  return {
    assetId: query.assetId as string,
    interactiveNonce: query.interactiveNonce as string,
    interactivePublicKey: query.interactivePublicKey as string,
    profileId: query.profileId as string,
    urlSlug: query.urlSlug as string,
    username: query.username as string,
    visitorId: Number(query.visitorId),
  };
};
