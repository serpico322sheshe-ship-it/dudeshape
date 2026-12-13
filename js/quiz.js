(function () {
    const questions = [
        {
            text: 'Какая древесина считается одной из самых прочных и долговечных для мебели?',
            answers: ['Сосна', 'Ель', 'Дуб', 'Липа'],
            correct: 2
        },
        {
            text: 'Какова стандартная высота обеденного стола?',
            answers: ['Около 45 см', 'Около 75 см', 'Около 110 см', 'Около 130 см'],
            correct: 1
        },
        {
            text: 'Какие цвета визуально расширяют небольшую комнату?',
            answers: ['Тёмные и насыщенные', 'Светлые и нейтральные', 'Только чёрный', 'Только красный'],
            correct: 1
        },
        {
            text: 'Что означает эргономичная мебель?',
            answers: [
                'Самая дорогая мебель',
                'Мебель только из металла',
                'Мебель, удобная для тела и безопасная для здоровья',
                'Мебель без ножек'
            ],
            correct: 2
        }
    ];
    const quizBox = document.getElementById('quiz');
    if (!quizBox) return;
    const progress = quizBox.querySelector('.quiz__progress');
    const question = quizBox.querySelector('.quiz__question');
    const answersBox = quizBox.querySelector('.quiz__answers');
    const nextButton = quizBox.querySelector('.quiz__next');
    if (!progress || !question || !answersBox || !nextButton) {
        console.error('Не найдены необходимые элементы теста.');
        return;
    }
    let current = 0;
    let score = 0;
    let answered = false;
    let finished = false;
    // Отображение вопроса
    function showQuestion() {
        const q = questions[current];
        answered = false;
        nextButton.hidden = true;
        progress.textContent =
            `Вопрос ${current + 1} из ${questions.length}`;
        question.textContent = q.text;
        answersBox.innerHTML = '';
        q.answers.forEach((answer, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = answer;
            button.addEventListener('click', () => {
                chooseAnswer(index);
            });
            answersBox.appendChild(button);
        });
    }
    // Проверка ответа
    function chooseAnswer(index) {
        if (answered || finished) return;
        answered = true;
        const q = questions[current];
        const buttons = answersBox.querySelectorAll('button');
        if (index === q.correct) {
            score++;
        }
        buttons.forEach((button, i) => {
            button.disabled = true;
            if (i === q.correct) {
                button.classList.add('correct');
            } else if (i === index) {
                button.classList.add('wrong');
            }
        });
        nextButton.textContent =
            current === questions.length - 1
                ? 'Показать результат'
                : 'Дальше';
        nextButton.hidden = false;
    }
    // Отображение результата
    function showResult() {
        finished = true;
        const percent = Math.round(
            (score / questions.length) * 100
        );
        let comment = 'Есть что подтянуть — загляните в наш каталог!';
        if (percent >= 80) {
            comment = 'Отлично, вы разбираетесь в мебели!';
        } else if (percent >= 50) {
            comment = 'Неплохо, но можно лучше.';
        }
        progress.textContent = 'Тест завершён';
        question.textContent =
            `Ваш результат: ${score} из ${questions.length} (${percent}%)`;
        answersBox.innerHTML = '';
        const resultText = document.createElement('p');
        resultText.textContent = comment;
        answersBox.appendChild(resultText);
        nextButton.textContent = 'Пройти ещё раз';
    }
    // Повторное прохождение
    function restart() {
        current = 0;
        score = 0;
        answered = false;
        finished = false;
        showQuestion();
    }
    // Переход к следующему вопросу
    function next() {
        if (!answered) return;
        if (current < questions.length - 1) {
            current++;
            showQuestion();
        } else {
            showResult();
        }
    }
    // Обработчик кнопки
    nextButton.addEventListener('click', () => {
        if (finished) {
            restart();
        } else {
            next();
        }
    });
    // Первый запуск
    showQuestion();
})();
