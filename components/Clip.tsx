import { PHONE, fullClip, phoneClip } from "@/lib/media";

/** The two sources of a <video>: the browser picks the light one on phones. `own` is for a clip that lives with the site instead of the video store. */
export default function Clip({ name, own }: { name: string; own?: string }) {
  return (
    <>
      <source src={phoneClip(name)} media={PHONE} type="video/mp4" />
      <source src={own ?? fullClip(name)} type="video/mp4" />
    </>
  );
}
