import { create } from "zustand";
import { Howl } from "howler";

// Module-level so Howl survives React re-renders and page navigation
let sound = null;

const usePlayerStore = create((set, get) => ({
    currentSong: null,
    queue: [],
    isPlaying: false,
    duration: 0,
    volume: 1,

    setVolume: (v) => {
        if (sound) sound.volume(v);
        set({ volume: v });
    },

    playSong: (song, queue = []) => {
        if (sound) {
            sound.unload();
            sound = null;
        }

        sound = new Howl({
            src: [song.uri],
            html5: true,
            volume: get().volume,
            onplay: () => set({ isPlaying: true, duration: sound.duration() }),
            onpause: () => set({ isPlaying: false }),
            onend: () => get().nextSong(),
            onloaderror: (_id, err) => console.error("Audio load error:", err),
        });

        sound.play();
        set({
            currentSong: song,
            queue: queue.length ? queue : [song],
            isPlaying: true,
        });
    },

    togglePlay: () => {
        if (!sound) return;
        if (get().isPlaying) {
            sound.pause();
        } else {
            sound.play();
        }
    },

    seekTo: (seconds) => {
        if (sound) sound.seek(seconds);
    },

    getSeek: () => sound?.seek() ?? 0,

    nextSong: () => {
        const { queue, currentSong } = get();
        const idx = queue.findIndex(
            (s) => (s._id || s.id) === (currentSong?._id || currentSong?.id)
        );
        if (idx !== -1 && idx < queue.length - 1) {
            get().playSong(queue[idx + 1], queue);
        } else {
            set({ isPlaying: false });
        }
    },

    prevSong: () => {
        const { queue, currentSong } = get();
        const idx = queue.findIndex(
            (s) => (s._id || s.id) === (currentSong?._id || currentSong?.id)
        );
        if (idx > 0) get().playSong(queue[idx - 1], queue);
    },
}));

export default usePlayerStore;
