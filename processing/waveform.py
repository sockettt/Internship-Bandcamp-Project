import subprocess
import numpy as np
import tempfile
import wave
import os

def generate_waveform(audio_path):
    temp_wav = tempfile.NamedTemporaryFile(
        suffix='.wav',
        delete=False
    )
    temp_wav.close()
    try:
        # CONVERT AUDIO TO WAV
        ffmpeg_command = [
            'ffmpeg',
            '-y',
            '-i',
            audio_path,
            '-ac',
            '1',
            '-ar',
            '8000',
            temp_wav.name
        ]
        subprocess.run(
            ffmpeg_command,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=True
        )
        # READ WAV DATA
        with wave.open(temp_wav.name, 'rb') as wav_file:
            frames = wav_file.readframes(
                wav_file.getnframes()
            )
            samples = np.frombuffer(
                frames,
                dtype=np.int16
            )
        # REDUCE DATA SIZE
        total_samples = 100
        block_size = max(
            1,
            len(samples) // total_samples
        )
        waveform = []
        for i in range(total_samples):
            start = i * block_size
            end = start + block_size
            block = samples[start:end]
            if len(block) == 0:
                waveform.append(0)
                continue
            amplitude = int(
                np.abs(block).mean()
            )
            normalized = min(
                100,
                amplitude // 100
            )
            waveform.append(normalized)
        return waveform
    finally:
        if os.path.exists(temp_wav.name):
            os.remove(temp_wav.name)