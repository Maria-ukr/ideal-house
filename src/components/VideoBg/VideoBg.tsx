import {VideoBgProps} from '@/src/types/index';

function VideoBg({videoSrc, classVideoBox, poster}: VideoBgProps) {
  return (
    <video 
      autoPlay
      muted
      loop
      playsInline
      poster={poster || undefined}
      className={`absolute inset-0 w-full h-full object-cover ${classVideoBox ?? ''}`} 
    >
      {videoSrc ? <source src={videoSrc} type="video/mp4" /> : null}
      Your browser does not support the video tag.
    </video>
  )
}

export default VideoBg;