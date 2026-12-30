const player = document.getElementById('player');
const play = document.getElementById('playButtom');
play.addEventListener('click', function() {
    if (player.paused) {
        player.play();
    } else {
        player.pause();
    }
});
/*ปุ่ม play/pause */
const mascot = document.querySelector('.mascot');

player.addEventListener('play', function() {
    play.textContent = 'Pause';
    mascot.classList.add('playing');
});

player.addEventListener('pause', function() {
    play.textContent = 'Play';
    mascot.classList.remove('playing');
});

/*ฟังชันสืเพิ่มเสียงลดเสียง  */
const volume = document.getElementById('volumeSlider');
volume.addEventListener('input',function(){
    player.volume = volume.value/100;
})
/*เวลาเพลงบน Bar*/
const progress = document.getElementById('progress')
const currenttime = document.getElementById('currentTime');

/*Event update เวลา*/
player.addEventListener('timeupdate', function() {
    if (player.duration > 0) {
        progress.value = (player.currentTime / player.duration) * 100;
    }
    currenttime.textContent = formatTime(player.currentTime);
});
progress.addEventListener('input',function(){
    if(player.duration > 0){
        player.currentTime = (progress.value/100) * player.duration;
    }
})

/*ฟังชังแปลงวินาทีเพื่อแสดงเป็นนาที*/
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}


const duration = document.getElementById('duration')
player.addEventListener('loadedmetadata',function(){
    duration.textContent = formatTime(player.duration);
});

let songs = [];
let currentIndex = 0;


function loadSong(index) {
   currentIndex = index;
   player.src = songs[index].src;
   player.load();
   songtitle.textContent = songs[index].title;
}

const Next = document.getElementById('nextButton')
Next.addEventListener('click',nextSong);


const Prev = document.getElementById('prevButton')
Prev.addEventListener('click',function(){
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
    prevIndex = songs.length-1;
    }
    loadSong(prevIndex);
    player.play();
   
})

function nextSong(){
    let nextIndex = currentIndex + 1;
    if (nextIndex >= songs.length) {
    nextIndex = 0;
    }
    loadSong(nextIndex);
    player.play();

}
player.addEventListener('ended', nextSong);


const songtitle = document.getElementById('songTitle')



async function fetchSongs() {
    const response = await fetch('/api/songs');
    songs = await response.json();

    if (songs.length > 0) {
        loadSong(0);
    }
}
fetchSongs();

