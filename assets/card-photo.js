(() => {
  const maxEdge = 1400;
  const maxDataLength = 420000;
  const maxFileBytes = 32 * 1024 * 1024;

  function encodePhoto(source, width, height) {
    if (!width || !height) throw new Error('无法读取照片尺寸。');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('此浏览器无法处理照片。');

    const longEdge = Math.max(width, height);
    try {
      for (const edge of [maxEdge, 1050, 760, 520, 360]) {
        const scale = Math.min(1, edge / longEdge);
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingQuality = 'high';
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        for (const quality of [0.88, 0.76, 0.65]) {
          const photo = canvas.toDataURL('image/jpeg', quality);
          if (photo.startsWith('data:image/jpeg;base64,') && photo.length <= maxDataLength) return photo;
        }
      }
      throw new Error('无法压缩这张照片。');
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  async function fromFile(file) {
    if (!file?.size) throw new Error('请选择有效的图片。');
    if (file.size > maxFileBytes) throw new Error('请选择小于 32 MB 的照片。');
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
      } catch {
        throw new Error('无法读取照片，请换用 JPG、PNG 或 WebP 图片。');
      }
      return encodePhoto(image, image.naturalWidth, image.naturalHeight);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function openCaptureInput() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'environment');
    input.hidden = true;
    const container = document.activeElement?.closest('dialog[open]') ||
      Array.from(document.querySelectorAll('dialog[open]')).at(-1) || document.body;
    container.append(input);

    return new Promise((resolve, reject) => {
      let settled = false;
      let fallbackTimer = null;
      const cleanup = () => {
        if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
        window.removeEventListener('focus', scheduleCancel);
        document.removeEventListener('visibilitychange', onVisibility);
        input.remove();
      };
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        cleanup();
        fn(value);
      };
      const cancel = () => finish(resolve, null);
      const scheduleCancel = () => {
        if (settled || fallbackTimer) return;
        fallbackTimer = setTimeout(() => {
          fallbackTimer = null;
          if (settled) return;
          const file = input.files?.[0];
          if (file) finish(f => fromFile(f).then(resolve, reject), file);
          else finish(resolve, null);
        }, 600);
      };
      const onVisibility = () => {
        if (document.visibilityState === 'visible') scheduleCancel();
      };
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (file) finish(f => fromFile(f).then(resolve, reject), file);
        else finish(resolve, null);
      }, { once: true });
      input.addEventListener('cancel', cancel, { once: true });
      window.addEventListener('focus', scheduleCancel);
      document.addEventListener('visibilitychange', onVisibility);
      try {
        input.click();
      } catch {
        finish(reject, new Error('无法打开相机，请选择已有照片。'));
      }
    });
  }

  function openWebcam(dialog) {
    dialog.className = 'deck-card-camera';
    dialog.setAttribute('aria-label', '拍照录入');
    dialog.innerHTML = `
      <h2>拍照录入</h2>
      <video autoplay muted playsinline aria-label="相机预览"></video>
      <p role="status">正在打开相机…</p>
      <div class="deck-card-camera-actions">
        <button type="button" autofocus>取消</button>
        <button type="button" class="primary" disabled>拍照</button>
      </div>`;
    const video = dialog.querySelector('video');
    const status = dialog.querySelector('[role="status"]');
    const [cancelButton, captureButton] = dialog.querySelectorAll('button');
    document.body.append(dialog);

    return new Promise((resolve, reject) => {
      let stream;
      let finished = false;
      const finish = (photo, error) => {
        if (finished) return;
        finished = true;
        stream?.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        if (dialog.open) dialog.close();
        dialog.remove();
        if (error) reject(error);
        else resolve(photo);
      };
      const fail = () => finish(null, new Error('无法打开相机，请检查相机权限或选择已有照片。'));

      cancelButton.addEventListener('click', () => finish(null));
      dialog.addEventListener('close', () => finish(null));
      video.addEventListener('canplay', () => {
        captureButton.disabled = false;
        status.textContent = '';
      }, { once: true });
      video.addEventListener('error', fail, { once: true });
      captureButton.addEventListener('click', () => {
        try {
          finish(encodePhoto(video, video.videoWidth, video.videoHeight));
        } catch (error) {
          finish(null, error);
        }
      });

      try {
        dialog.showModal();
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(cameraStream => {
          if (finished) {
            cameraStream.getTracks().forEach(track => track.stop());
            return;
          }
          stream = cameraStream;
          video.srcObject = stream;
        }).catch(fail);
      } catch {
        fail();
      }
    });
  }

  function openCamera() {
    const mobile = window.Capacitor?.isNativePlatform?.() || navigator.userAgentData?.mobile ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (mobile) return openCaptureInput();

    const dialog = document.createElement('dialog');
    if (!navigator.mediaDevices?.getUserMedia || !dialog.showModal) {
      return Promise.reject(new Error('当前浏览器无法打开相机，请选择已有照片。'));
    }
    return openWebcam(dialog);
  }

  window.KdmCardPhoto = Object.freeze({ openCamera, fromFile });
})();
