/* The integrated prototype's art-frame rule, ported verbatim from home.html artFrame():
   const m = ir > br*1.38 ? 'contain' : 'cover'  — i.e. cover unless the painting is
   more than 1.38× wider (in ratio) than its frame; then contain on a blurred field.
   INTEGRATION_NOTES §2: "Never crop a painting brutally." */
export const ART_FRAME_TOLERANCE=1.38;
export function artFrameMode(w,h,fw,fh){
 if(!(w>0&&h>0&&fw>0&&fh>0))return "contain";
 return (w/h)>(fw/fh)*ART_FRAME_TOLERANCE?"contain":"cover";
}
