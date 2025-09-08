let next = document.querySelector('.next')
let prev = document.querySelector('.prev')


function nextSlide() {
    let items = document.querySelectorAll('.item');
    document.querySelector('.maingioithieu').appendChild(items[0]);
}

function prevSlide() {
    let items = document.querySelectorAll('.item');
    document.querySelector('.maingioithieu').prepend(items[items.length - 1]);
}


let autoSlide = setInterval(nextSlide, 3000);


function resetAutoSlide() {
    clearInterval(autoSlide); // Dừng chuyển slide tự động
    autoSlide = setTimeout(() => {
        autoSlide = setInterval(nextSlide, 3000); 
    }, 6000);
}

// Nút next
next.addEventListener('click', function () {
    nextSlide();
    resetAutoSlide(); // Dừng tự động trong 6s
});

// Nút prev
prev.addEventListener('click', function () {
    prevSlide();
    resetAutoSlide(); // Dừng tự động trong 6s
});