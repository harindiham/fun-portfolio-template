
import { useCallback, useEffect, useRef, useState } from "react";
import interactive from "../assets/interactive.jpeg";
import "./Contact.css";


const AUDIO_SOURCE = "/audio/lightfield-track.mp3";

const PALETTE = {
  cyan: "#6FB5D2",
  purple: "#7E65D2",
  cream: "#E5D9D1",
  background: "#201B24",
};

const createBeatState = () => ({
  previousLow: 0,
  previousHigh: 0,
  lowAverage: 0,
  highAverage: 0,
  kickStrength: 0,
  snareStrength: 0,
  bassLevel: 0,
  lastKick: 0,
  lastSnare: 0,
  lastFrameTime: 0,
});

export function Lightfield({ variant = "default" }) {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const sourceImageRef = useRef(null);

  const particlesRef = useRef([]);
  const pointerRef = useRef({
    x: -1000,
    y: -1000,
    active: false,
  });

  const analyserRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioSourceRef = useRef(null);
  const audioDestinationRef = useRef(null);

  const recorderRef = useRef(null);
  const recordingStreamRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const sensitivityRef = useRef(1);
  const isRecordingRef = useRef(false);
  const originalCanvasSizeRef = useRef(null);

  const beatDetectionRef = useRef(createBeatState());

  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingQuality, setRecordingQuality] = useState("1080");
  const [particleCount, setParticleCount] = useState(0);
  const [sensitivity, setSensitivity] = useState(1);
  const [message, setMessage] = useState(
    "GENERATING PARTICLE FIELD"
  );

  // =========================================
  // CREATE PARTICLES FROM IMAGE
  // =========================================

  const createParticlesFromImage = useCallback((image) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const rect = canvas.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    if (!width || !height) return;

    const sampleCanvas = document.createElement("canvas");
    const sampleContext = sampleCanvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!sampleContext) return;

    const sampleWidth = 180;
    const sampleHeight = Math.max(
      1,
      Math.round(sampleWidth * (image.height / image.width))
    );

    sampleCanvas.width = sampleWidth;
    sampleCanvas.height = sampleHeight;

    const scale = Math.max(
      sampleWidth / image.width,
      sampleHeight / image.height
    );

    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;

    sampleContext.drawImage(
      image,
      (sampleWidth - drawWidth) / 2,
      (sampleHeight - drawHeight) / 2,
      drawWidth,
      drawHeight
    );

    const pixels = sampleContext.getImageData(
      0,
      0,
      sampleWidth,
      sampleHeight
    ).data;

    const aspect = sampleWidth / sampleHeight;

    // Use most of the available canvas while preserving
    // the original image proportions.
    let imageWidth = width * 0.90;
    let imageHeight = imageWidth / aspect;

    if (imageHeight > height * 0.88) {
      imageHeight = height * 0.88;
      imageWidth = imageHeight * aspect;
    }

    // Calculate the exact centre of the canvas.
    const offsetX = (width - imageWidth) / 2;
    const offsetY = (height - imageHeight) / 2;

    const nextParticles = [];
    const step = 2;

    for (let y = 0; y < sampleHeight; y += step) {
      for (let x = 0; x < sampleWidth; x += step) {
        const index = (y * sampleWidth + x) * 4;

        const alpha = pixels[index + 3];

        if (alpha < 80) continue;

        const brightness =
          (pixels[index] +
            pixels[index + 1] +
            pixels[index + 2]) / 3;

        if (brightness < 8) continue;

        const targetX =
          offsetX + (x / sampleWidth) * imageWidth;

        const targetY =
          offsetY + (y / sampleHeight) * imageHeight;

        nextParticles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          tx: targetX,
          ty: targetY,
          color: `rgba(${pixels[index]}, ${pixels[index + 1]}, ${pixels[index + 2]}, ${alpha / 255})`,
          size: 1 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    particlesRef.current = nextParticles;

    setParticleCount(nextParticles.length);
    setMessage("IMAGE TRANSFORMED INTO LIGHT");
  }, []);

  // =========================================
  // LOAD IMAGE AUTOMATICALLY
  // =========================================

  useEffect(() => {
    const image = new Image();

    image.onload = () => {
      sourceImageRef.current = image;
      createParticlesFromImage(image);
    };

    image.onerror = () => {
      setMessage("COULD NOT LOAD THE IMAGE");
      console.error("Could not load interactive.jpg");
    };

    image.src = interactive;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [createParticlesFromImage]);

  // =========================================
  // AUDIO ANALYSIS SETUP
  // =========================================

  const setupAudioAnalysis = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      setMessage("WEB AUDIO IS NOT SUPPORTED");
      return;
    }

    if (!audioContextRef.current) {
      const context = new AudioContextClass();
      const analyser = context.createAnalyser();
      const destination = context.createMediaStreamDestination();
      const source = context.createMediaElementSource(audio);

      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.2;
      analyser.minDecibels = -90;
      analyser.maxDecibels = -10;

      source.connect(analyser);

      analyser.connect(context.destination);
      analyser.connect(destination);

      audioContextRef.current = context;
      analyserRef.current = analyser;
      audioSourceRef.current = source;
      audioDestinationRef.current = destination;
    }

    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }
  };

  // =========================================
  // PLAY / PAUSE
  // =========================================

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await setupAudioAnalysis();

      if (audio.paused) {
        await audio.play();

        setIsPlaying(true);
        setMessage("LISTENING — PARTICLES RESPONDING");
      } else {
        audio.pause();

        setIsPlaying(false);
        setMessage("EXPERIENCE PAUSED");
      }
    } catch (error) {
      console.error("Audio playback error:", error);
      setMessage("COULD NOT PLAY THE AUDIO");
    }
  };

  // =========================================
  // FREQUENCY BAND ENERGY
  // =========================================

  const getBandEnergy = (
    frequencies,
    sampleRate,
    fftSize,
    minHz,
    maxHz
  ) => {
    const binWidth = sampleRate / fftSize;

    const start = Math.max(0, Math.floor(minHz / binWidth));
    const end = Math.min(
      frequencies.length,
      Math.ceil(maxHz / binWidth)
    );

    let total = 0;
    let count = 0;

    for (let i = start; i < end; i++) {
      total += frequencies[i] / 255;
      count++;
    }

    return count ? total / count : 0;
  };

  // =========================================
  // PARTICLE ANIMATION + BEAT DETECTION
  // =========================================

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let animationFrame;

    // Recalculate canvas and particle positions
    // whenever its dimensions change.
    const resize = () => {
      const rect = canvas.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      if (!width || !height) return;

      if (!isRecordingRef.current) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.max(1, Math.round(width * ratio));
        canvas.height = Math.max(1, Math.round(height * ratio));
      }

      // IMPORTANT:
      // Regenerate particle targets using the new canvas size.
      // This prevents the image from staying at an old position.
      if (sourceImageRef.current) {
        createParticlesFromImage(sourceImageRef.current);
      }
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (timestamp) => {
      if (!canvas.isConnected) return;

      const scaleX = canvas.width / Math.max(width, 1);
      const scaleY = canvas.height / Math.max(height, 1);

      context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      context.clearRect(0, 0, width, height);

      const particles = particlesRef.current;
      const analyser = analyserRef.current;
      const beat = beatDetectionRef.current;

      const deltaTime = beat.lastFrameTime
        ? Math.min((timestamp - beat.lastFrameTime) / 16.67, 3)
        : 1;

      beat.lastFrameTime = timestamp;

      let bass = 0;
      let kickEvent = 0;
      let snareEvent = 0;

      // READ AUDIO FREQUENCIES

      if (analyser && audioRef.current && !audioRef.current.paused) {
        const frequencies = new Uint8Array(
          analyser.frequencyBinCount
        );

        analyser.getByteFrequencyData(frequencies);

        const sampleRate = audioContextRef.current.sampleRate;
        const fftSize = analyser.fftSize;

        const subBass = getBandEnergy(
          frequencies,
          sampleRate,
          fftSize,
          35,
          100
        );

        const lowBass = getBandEnergy(
          frequencies,
          sampleRate,
          fftSize,
          100,
          180
        );

        const snareBand = getBandEnergy(
          frequencies,
          sampleRate,
          fftSize,
          1500,
          7000
        );

        const upperMid = getBandEnergy(
          frequencies,
          sampleRate,
          fftSize,
          700,
          1500
        );

        bass = subBass * 0.7 + lowBass * 0.3;

        // ADAPTIVE BASELINE

        beat.lowAverage +=
          (subBass - beat.lowAverage) * 0.025;

        beat.highAverage +=
          (snareBand - beat.highAverage) * 0.035;

        const lowFlux = Math.max(
          0,
          subBass - beat.previousLow
        );

        const highFlux = Math.max(
          0,
          snareBand - beat.previousHigh
        );

        beat.previousLow = subBass;
        beat.previousHigh = snareBand;

        // KICK DETECTION

        const kickThreshold = Math.max(
          0.025,
          beat.lowAverage * 0.38
        );

        const kickDetected =
          subBass > 0.055 &&
          lowFlux > kickThreshold &&
          timestamp - beat.lastKick > 180;

        if (kickDetected) {
          kickEvent = Math.min(1, 0.35 + lowFlux * 8);
          beat.lastKick = timestamp;
        }

        // SNARE DETECTION

        const snareThreshold = Math.max(
          0.025,
          beat.highAverage * 0.45
        );

        const snareDetected =
          snareBand > 0.045 &&
          highFlux > snareThreshold &&
          timestamp - beat.lastSnare > 130 &&
          upperMid > 0.025;

        if (snareDetected) {
          snareEvent = Math.min(1, 0.35 + highFlux * 8);
          beat.lastSnare = timestamp;
        }

        // CONTINUOUS BASS RESPONSE

        beat.bassLevel +=
          (bass - beat.bassLevel) * 0.22;
      } else {
        beat.bassLevel *= 0.94;
      }

      // DECAY BEAT IMPULSES

      const decay = Math.pow(0.84, deltaTime);

      beat.kickStrength = Math.max(
        beat.kickStrength * decay,
        kickEvent
      );

      beat.snareStrength = Math.max(
        beat.snareStrength * Math.pow(0.78, deltaTime),
        snareEvent
      );

      // EFFECT INTENSITY

      const centerX = width / 2;
      const centerY = height / 2;

      const currentSensitivity = sensitivityRef.current;

      const bassScale =
        1 + beat.bassLevel * 0.32 * currentSensitivity;

      const kickForce =
        beat.kickStrength * 950 * currentSensitivity;

      const snareFlash = Math.min(
        1,
        beat.snareStrength * 2.5 * currentSensitivity
      );

      // DRAW PARTICLES

      if (particles.length) {
        for (const particle of particles) {
          const targetX =
            centerX + (particle.tx - centerX) * bassScale;

          const targetY =
            centerY + (particle.ty - centerY) * bassScale;

          let forceX = 0;
          let forceY = 0;

          // CURSOR INTERACTION

          const pointer = pointerRef.current;

          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100 && distance > 0) {
              const force = (1 - distance / 100) * 3;

              forceX += (dx / distance) * force;
              forceY += (dy / distance) * force;
            }
          }

          // KICK PUSHES PARTICLES OUTWARD

          if (kickForce > 1) {
            const dx = particle.x - centerX;
            const dy = particle.y - centerY;

            const distance =
              Math.sqrt(dx * dx + dy * dy) || 1;

            forceX +=
              (dx / distance) * kickForce * 0.018;

            forceY +=
              (dy / distance) * kickForce * 0.018;
          }

          // RETURN PARTICLES TO IMAGE POSITIONS

          particle.vx +=
            (targetX - particle.x) * 0.018 + forceX;

          particle.vy +=
            (targetY - particle.y) * 0.018 + forceY;

          particle.vx *= 0.88;
          particle.vy *= 0.88;

          particle.x += particle.vx;
          particle.y += particle.vy;

          // BASS MAKES THE IMAGE BREATHE

          const pulse =
            1 +
            beat.bassLevel * 2.2 * currentSensitivity +
            beat.kickStrength * 0.7;

          const size = particle.size * pulse;

          // SNARE BRIGHTENS THE PARTICLES

          context.fillStyle =
            snareFlash > 0.12
              ? PALETTE.cream
              : particle.color;

          context.globalAlpha = Math.min(
            1,
            0.75 + snareFlash * 0.25
          );

          context.beginPath();

          context.arc(
            particle.x,
            particle.y,
            Math.max(0.5, size),
            0,
            Math.PI * 2
          );

          context.fill();
        }

        context.globalAlpha = 1;
      } else {
        context.fillStyle = "rgba(111,181,210,.7)";
        context.font = "10px monospace";
        context.textAlign = "center";

        context.fillText(
          "GENERATING PARTICLE FIELD...",
          centerX,
          centerY
        );
      }

      // SNARE FLASH

      if (snareFlash > 0.15) {
        context.fillStyle =
          `rgba(111,181,210,${snareFlash * 0.08})`;

        context.fillRect(0, 0, width, height);
      }

      animationFrame = requestAnimationFrame(draw);
    };

    animationFrame = requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, [createParticlesFromImage]);

  // =========================================
  // UPDATE SENSITIVITY
  // =========================================

  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);

  // =========================================
  // POINTER INTERACTION
  // =========================================

  const handlePointerMove = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();

    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    };
  };

  const clearPointer = () => {
    pointerRef.current.active = false;
  };

  // =========================================
  // VIDEO RECORDING
  // =========================================

  const startRecording = () => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    if (!particlesRef.current.length) {
      setMessage("PARTICLE FIELD IS NOT READY");
      return;
    }

    if (!canvas.captureStream || !window.MediaRecorder) {
      setMessage("VIDEO RECORDING IS NOT SUPPORTED");
      return;
    }

    try {
      const originalWidth = canvas.width;
      const originalHeight = canvas.height;

      originalCanvasSizeRef.current = {
        width: originalWidth,
        height: originalHeight,
      };

      const quality =
        recordingQuality === "4K"
          ? { width: 3840, height: 2160 }
          : { width: 1920, height: 1080 };

      canvas.width = quality.width;
      canvas.height = quality.height;

      isRecordingRef.current = true;

      const stream = canvas.captureStream(30);
      recordingStreamRef.current = stream;

      // INCLUDE AUDIO IN THE RECORDING

      if (audioDestinationRef.current) {
        const audioTracks =
          audioDestinationRef.current.stream.getAudioTracks();

        audioTracks.forEach((track) => {
          stream.addTrack(track);
        });
      }

      const mimeType = MediaRecorder.isTypeSupported(
        "video/webm;codecs=vp9"
      )
        ? "video/webm;codecs=vp9"
        : "video/webm";

      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond:
          recordingQuality === "4K"
            ? 20000000
            : 8000000,
      });

      recordedChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, {
          type: "video/webm",
        });

        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = downloadUrl;
        link.download =
          `lightfield-${recordingQuality.toLowerCase()}.webm`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

        recordingStreamRef.current?.getTracks().forEach((track) => {
          track.stop();
        });

        recordingStreamRef.current = null;
        isRecordingRef.current = false;

        const original = originalCanvasSizeRef.current;

        if (original) {
          canvas.width = original.width;
          canvas.height = original.height;
        }

        setIsRecording(false);
        setMessage("YOUR CREATION HAS BEEN EXPORTED");
      };

      recorder.onerror = () => {
        recordingStreamRef.current?.getTracks().forEach((track) => {
          track.stop();
        });

        recordingStreamRef.current = null;
        isRecordingRef.current = false;

        const original = originalCanvasSizeRef.current;

        if (original) {
          canvas.width = original.width;
          canvas.height = original.height;
        }

        setIsRecording(false);
        setMessage("RECORDING ERROR");
      };

      recorderRef.current = recorder;
      recorder.start(1000);

      setIsRecording(true);
      setMessage(
        `RECORDING ${recordingQuality} — CREATE SOMETHING`
      );
    } catch (error) {
      console.error("Recording error:", error);

      isRecordingRef.current = false;

      const original = originalCanvasSizeRef.current;

      if (original) {
        canvas.width = original.width;
        canvas.height = original.height;
      }

      setIsRecording(false);
      setMessage("RECORDING COULD NOT START");
    }
  };

  const stopRecording = () => {
    if (
      recorderRef.current &&
      recorderRef.current.state !== "inactive"
    ) {
      recorderRef.current.stop();
    }
  };

  // =========================================
  // CLEANUP
  // =========================================

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }

      if (recordingStreamRef.current) {
        recordingStreamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // =========================================
  // LIGHTFIELD UI
  // =========================================

  
  // =========================================
  // LIGHTFIELD UI
  // =========================================

  if (variant === "hero") {
    return (
      <div className="lightfield lightfield-hero">
        <canvas
          ref={canvasRef}
          className="lightfield-canvas"
          onPointerMove={handlePointerMove}
          onPointerLeave={clearPointer}
          onClick={togglePlayback}
          aria-label="Interactive Lightfield. Click to toggle audio."
        />

        <audio
          ref={audioRef}
          src={AUDIO_SOURCE}
          preload="auto"
          loop
          onError={() => {
            setMessage("AUDIO FILE COULD NOT BE LOADED");
          }}
        />

        <div className="lightfield-hero-overlay">
          <span>INTERACTIVE EXPERIMENT / 01</span>
          <span>{isPlaying ? "SOUND ACTIVE" : "MOVE TO EXPLORE"}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="lightfield">
      <div className="lightfield-heading">
        <div>
          <span className="lightfield-kicker"></span>
          <h3><span>.</span></h3>
        </div>

        <span className="lightfield-live">
          <i /> LIVE
        </span>
      </div>

      <div className="lightfield-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="lightfield-canvas"
          onPointerMove={handlePointerMove}
          onPointerLeave={clearPointer}
        />

        <div className="lightfield-canvas-label">
          <span>PARTICLE FIELD</span>
          <span>{particleCount.toLocaleString()} POINTS</span>
        </div>

        <div className="lightfield-canvas-hint">
          MOVE YOUR CURSOR THROUGH THE LIGHT
        </div>
      </div>

      <div className="lightfield-status">
        <span className="status-dot" />
        {message}
      </div>

      <div className="lightfield-controls">
        <audio
          ref={audioRef}
          src={AUDIO_SOURCE}
          preload="auto"
          loop
          onError={() => {
            setMessage("AUDIO FILE COULD NOT BE LOADED");
          }}
        />

        <div className="lightfield-audio-row">
          <button
            className="lightfield-play"
            onClick={togglePlayback}
          >
            {isPlaying
              ? "Ⅱ PAUSE EXPERIENCE"
              : "▶ PLAY EXPERIENCE"}
          </button>

          <label className="lightfield-sensitivity">
            REACTIVITY
            <input
              type="range"
              min="0.3"
              max="1.5"
              step="0.1"
              value={sensitivity}
              onChange={(event) =>
                setSensitivity(Number(event.target.value))
              }
            />
          </label>
        </div>

        <div className="lightfield-record-row">
          <label className="lightfield-quality">
            EXPORT
            <select
              value={recordingQuality}
              onChange={(event) =>
                setRecordingQuality(event.target.value)
              }
              disabled={isRecording}
            >
              <option value="1080">1080P</option>
              <option value="4K">4K</option>
            </select>
          </label>

          {!isRecording ? (
            <button
              className="lightfield-record"
              onClick={startRecording}
            >
              <i />
              RECORD
            </button>
          ) : (
            <button
              className="lightfield-record recording"
              onClick={stopRecording}
            >
              <i />
              STOP RECORDING
            </button>
          )}
        </div>
      </div>

      <div className="lightfield-footer">
        <span>IMAGE × SOUND × MOVEMENT</span>
        <span>MADE IN YOUR BROWSER</span>
      </div>
    </div>
  );

}

// =========================================
// CONTACT SECTION
// =========================================

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-topline">
        <span>05 / GET IN TOUCH</span>
        <span>LET'S MAKE SOMETHING MOVE.</span>
      </div>

      <div className="contact-split">
        <div className="contact-left">
          <div className="contact-content">
            <span className="intro-label">
              HAVE AN IDEA? LET'S MAKE IT REAL.
            </span>

            <h2>
              LET'S
              <br />
              CREATE
              <br />
              <span>SOMETHING.</span>
            </h2>

            <p>
              Whether it's a creative collaboration, a project,
              or simply a conversation, I'd like to hear from you.
            </p>

            <a
              className="contact-email"
              href="mailto:harindiarshana@gmail.com"
            >
              HARINDIARSHANA@GMAIL.COM <span>↗</span>
            </a>
          </div>

          <div className="contact-links">
            <a
              href="https://github.com/harindiham"
              target="_blank"
              rel="noreferrer"
            >
              GITHUB ↗
            </a>

            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
            >
              LINKEDIN ↗
            </a>

            <a href="mailto:harindiarshana@gmail.com">
              EMAIL ↗
            </a>
          </div>
        </div>

        <div className="contact-right">
          <Lightfield />
        </div>
      </div>

      <footer className="contact-footer">
        <span>DESIGNED & DEVELOPED WITH CURIOSITY.</span>
        <a href="#home">BACK TO TOP ↑</a>
        <span>© 2026</span>
      </footer>
    </section>
  );
}

export default Contact;
