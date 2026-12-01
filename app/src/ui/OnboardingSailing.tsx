import { Vehicle } from './Common';

const swell = `M-128 262 q32 -14 64 0 ${'t64 0 '.repeat(13)}`;
const foam = `M-128 275 q32 -10 64 0 ${'t64 0 '.repeat(13)}`;

/** Air memiliki bidang sendiri; gerakan kapal tidak membawa ombak ikut bergoyang. */
export default function OnboardingSailing() {
  return <div className="onboarding-sailing">
    <Vehicle />
    <svg className="sailing-sea" viewBox="0 0 512 320" aria-hidden="true">
      <path className="sailing-swell" d={`${swell} L768 340 H-128 Z`} fill="#2a9d8f" />
      <path className="sailing-foam" d={foam} fill="none" stroke="#a8e0d6" strokeWidth="4" strokeLinecap="round" />
    </svg>
  </div>;
}
