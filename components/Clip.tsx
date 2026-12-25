import { PHONE, fullClip, phoneClip } from "@/lib/media";

/** The two sources of a <video>: the browser picks the light one on phones. */
export default function Clip({ name }: { name: string }) {
  return (
    <>
      <source src={phoneClip(name)} media={PHONE} type="video/mp4" />
      <source src={fullClip(name)} type="video/mp4" />
    </>
  );
}
