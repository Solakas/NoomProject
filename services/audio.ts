export const AudioUtils = {
  base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  },

  arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  },

  async decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number = 24000,
    numChannels: number = 1
  ): Promise<AudioBuffer> {
    try {
      // 1. Try native browser decoding first (handles WAV, MP3, etc.)
      // We create a copy because decodeAudioData detaches the buffer
      const bufferCopy = new ArrayBuffer(data.byteLength);
      new Uint8Array(bufferCopy).set(data);
      return await ctx.decodeAudioData(bufferCopy);
    } catch (e) {
      // 2. Fallback to Raw PCM 16-bit LE decoding
      // Ensure buffer is safe for Int16Array (even byte length)
      const byteLength = data.byteLength;
      const safeLength = byteLength + (byteLength % 2);
      const buffer = new ArrayBuffer(safeLength);
      const view = new Uint8Array(buffer);
      view.set(data);

      const dataInt16 = new Int16Array(buffer);
      const frameCount = dataInt16.length / numChannels;
      const audioBuffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

      for (let channel = 0; channel < numChannels; channel++) {
        const channelData = audioBuffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
          // Convert Int16 to Float32 [-1.0, 1.0]
          channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
      }
      return audioBuffer;
    }
  },

  createPcmBlob(data: Float32Array): { data: string; mimeType: string } {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      // Clamp and convert Float32 to Int16
      const s = Math.max(-1, Math.min(1, data[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return {
      data: AudioUtils.arrayBufferToBase64(int16.buffer),
      mimeType: 'audio/pcm;rate=16000',
    };
  }
};