import { PHONE, fullClip, phoneClip } from "@/lib/media";

/** The two sources of a <video>: the browser picks the light one on phones. `own` is for a clip that lives with the site instead of the video store. */
export default function Clip({ name, own, tall }: { name: string; own?: string; /** a phone held upright gets its own cut, so no sharpness is spent on what it cannot show */ tall?: boolean }) {
  return (
    <>
      {tall && <source src={phoneClip(`${name}-tall`)} media={`${PHONE} and (max-aspect-ratio: 3/4)`} type="video/mp4" />}
      <source src={phoneClip(name)} media={PHONE} type="video/mp4" />
      <source src={own ?? fullClip(name)} type="video/mp4" />
    </>
  );
}
