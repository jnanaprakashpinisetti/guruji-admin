import React, { useEffect, useRef, useState } from "react";
import Button from "../Button/Button";
export default function PhotoCapture({ value, onChange, accept="image/*", label="Upload photo", maxSizeMB=8, showUpload=true }) {
  const inputRef=useRef(null), videoRef=useRef(null), streamRef=useRef(null);
  const [cameraOpen,setCameraOpen]=useState(false),[error,setError]=useState("");
  const stop=()=>{streamRef.current?.getTracks().forEach(track=>track.stop());streamRef.current=null;setCameraOpen(false);};
  useEffect(()=>()=>streamRef.current?.getTracks().forEach(track=>track.stop()),[]);
  const start=async()=>{
    setError("");
    try{
      const stream=await navigator.mediaDevices?.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
      if(!stream)throw new Error("Camera is not available in this browser.");
      streamRef.current=stream;setCameraOpen(true);
      requestAnimationFrame(()=>{if(videoRef.current)videoRef.current.srcObject=stream;});
    }catch(e){setError(e.message||"Camera permission was denied. Use Upload photo instead.");}
  };
  const capture=()=>{
    const video=videoRef.current;if(!video||!video.videoWidth)return;
    const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;
    canvas.getContext("2d").drawImage(video,0,0);
    canvas.toBlob(blob=>{if(blob){const file=new File([blob],`capture-${Date.now()}.jpg`,{type:"image/jpeg"});onChange?.(file);stop();}},"image/jpeg",.86);
  };
  const choose=(event)=>{
    const file=event.target.files?.[0];if(!file)return;
    if(file.size>maxSizeMB*1024*1024){setError(`Photo must be smaller than ${maxSizeMB} MB.`);return;}
    setError("");onChange?.(file);
  };
  return <div className="admin-photo-capture">
    <div className="admin-photo-capture__actions">
      {showUpload && <Button type="button" variant="secondary" size="sm" onClick={()=>inputRef.current?.click()}><i className="bi bi-upload me-1"/>{label}</Button>}
      <Button type="button" variant="secondary" size="sm" onClick={start}><i className="bi bi-camera me-1"/>Take Photo</Button>
      <input ref={inputRef} type="file" accept={accept} capture="environment" hidden onChange={choose}/>
    </div>
    {cameraOpen&&<div className="admin-photo-capture__camera"><video ref={videoRef} autoPlay playsInline muted/><div><Button type="button" onClick={capture}>Capture</Button><Button type="button" variant="secondary" onClick={stop}>Cancel</Button></div></div>}
    {value&&<small className="admin-photo-capture__filename">{value.name||"Photo selected"}</small>}
    {error&&<small className="admin-error">{error}</small>}
  </div>;
}
