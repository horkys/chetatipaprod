const THANATOS = {
  key:        'thanatos',
  name:       'Танатос',
  emoji:      '🛡️',
  statLabels: { water: 'Батарея', food: 'Хладагент', energy: 'CPU' },
  btnLabels:  { drink: 'Зарядить', eat: 'Охладить',  rest:  'Оптимизировать' },
  stats:      { water: 100,        food: 70,           energy: 80  },
  decay:      { water: 17,          food: 17,            energy: 13   },
  actions:    { drink: 14,         eat:  21,           rest:   11  }
};

// Фабрика персонажа

function createCharacter(config) {
  // Приватное состояние — только внутри фабрики
  let water  = config.stats.water;
  let food   = config.stats.food;
  let energy = config.stats.energy;
  let dead   = false;

  // Логи внутри замыкания
  const eventLog = [];

  function clamp(val) {
    return Math.max(0, Math.min(100, val));
  }

  function addLog(msg) {
    eventLog.unshift(msg);
    if (eventLog.length > 10) eventLog.pop();
  }

  return {
    getName:   () => config.name,
    getEmoji:  () => config.emoji,
    getWater:  () => water,
    getFood:   () => food,
    getEnergy: () => energy,
    isDead:    () => dead,
    getLog:    () => [...eventLog],

    //  После смерти методы не меняют состояние
    drink(amount = config.actions.drink) {
      if (dead) return;
      water = clamp(water + amount);
      addLog(`+${amount} воды`);
    },

    eat(amount = config.actions.eat) {
      if (dead) return;
      food = clamp(food + amount);
      addLog(`+${amount} еды`);
    },

    rest(amount = config.actions.rest) {
      if (dead) return;
      energy = clamp(energy + amount);
      addLog(`+${amount} энергии`);
    },

    tick() {
      if (dead) return;
      water  = clamp(water  - config.decay.water);
      food   = clamp(food   - config.decay.food);
      energy = clamp(energy - config.decay.energy);
      addLog(`тик: -${config.decay.water}💧 -${config.decay.food}🍖 -${config.decay.energy}⚡`);

      if (water === 0 || food === 0 || energy === 0) {
        dead = true;
        addLog(`умер: water=${water}, food=${food}, energy=${energy}`);
      }
    }
  };
}

//DOM

document.addEventListener('DOMContentLoaded', () => {

  // Сразу запускаем игру с Танатосом
  startGame(THANATOS);

  function startGame(config) {
    document.getElementById('game-screen').style.display = 'block';

    const character = createCharacter(config);

    // Имя и эмодзи персонажа — из JS в HTML
    document.getElementById('character-name').textContent  = character.getName();
    document.getElementById('character-emoji').textContent = character.getEmoji();

    // Подставляем названия статов и кнопок из конфига
    document.querySelector('#water .name').textContent  = config.statLabels.water;
    document.querySelector('#food .name').textContent   = config.statLabels.food;
    document.querySelector('#energy .name').textContent = config.statLabels.energy;
    document.getElementById('drink').textContent = config.btnLabels.drink;
    document.getElementById('eat').textContent   = config.btnLabels.eat;
    document.getElementById('rest').textContent  = config.btnLabels.rest;

    const waterCount  = document.querySelector('#water .count');
    const foodCount   = document.querySelector('#food .count');
    const energyCount = document.querySelector('#energy .count');
    const alertEl     = document.querySelector('.alert');
    const drinkBtn    = document.getElementById('drink');
    const eatBtn      = document.getElementById('eat');
    const restBtn     = document.getElementById('rest');
    const pauseBtn    = document.getElementById('pause-btn');
    const logList     = document.getElementById('log');

    let paused = false;

    // Отрисовка UI
    function updateUI() {
      const w = character.getWater();
      const f = character.getFood();
      const e = character.getEnergy();

      waterCount.textContent  = w;
      foodCount.textContent   = f;
      energyCount.textContent = e;

      // Красный цвет при <= 30
      waterCount.style.color  = w <= 30 ? 'red' : 'black';
      foodCount.style.color   = f <= 30 ? 'red' : 'black';
      energyCount.style.color = e <= 30 ? 'red' : 'black';

      // Обновление логов
      logList.innerHTML = '';
      character.getLog().forEach(msg => {
        const li = document.createElement('li');
        li.textContent = msg;
        logList.appendChild(li);
      });
    }

    // Смерть персонажа
    function handleDeath() {
      clearInterval(timer);
      drinkBtn.disabled = true;
      eatBtn.disabled   = true;
      restBtn.disabled  = true;
      pauseBtn.disabled = true;
      alertEl.style.display = 'block';
      if (confirm('Начать заново?')) {
        location.reload();
      }
    }

    // Первый рендер
    updateUI();

    // Таймер жизни
    const timer = setInterval(() => {
      if (paused) return;
      character.tick();
      updateUI();
      if (character.isDead()) handleDeath();
    }, 1000);

    // Кнопки действий
    drinkBtn.addEventListener('click', () => { character.drink(); updateUI(); });
    eatBtn.addEventListener('click',   () => { character.eat();   updateUI(); });
    restBtn.addEventListener('click',  () => { character.rest();  updateUI(); });

    //пауза / продолжить
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Продолжить' : 'Пауза';
    });
  }
});