const buttons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');

buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
        document.querySelector('.filter-btn.active').classList.remove('active');
        btn.classList.add('active');

        const genre = btn.dataset.genre;
        cards.forEach(function (card) {
            if (genre === 'all' || card.dataset.genre === genre) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    });
});