
  (() => {
    document.addEventListener('DOMContentLoaded', () => {
  const size = 4;
  const grid = document.querySelector('#grid-container');
  const winning_layout = document.querySelector('.win');

  if (grid === null || winning_layout === null) {
  throw new Error('Missing html elements');
  }
  
    let drag_index = null;
    let moves = 0;
    let seconds = 0;
    let timer_id = null;

    function create_tiles_order(){
      const list = [];
      for (let i = 1; i < size * size; i++){
        list.push(i);
      }
      list.push(0);
      return list;
    }

    function shuffle(list){
      const copy = [...list];
      const result = [];

      while(copy.length >0){
        const random = Math.floor(Math.random() * copy.length);
        result.push(copy[random]);
        copy.splice(random, 1);
      }
      return result;
    }
    function count_inversions(list){
      let inversions = 0;
      for(let i = 0; i < list.length; i++){
        for(let s = i + 1; s < list.length; s++){
          if(list[i] !== 0 && list[s] !== 0 && list[i] > list[s]){
            inversions++;
          }
        }
      }
      return inversions;
    }
    
    // besoin de 2 infos (combien d'inversion = tuiles dans le désordre) et ou est la tuile vide
    function is_winnable(list){
      const empty_row = Math.floor(list.indexOf(0) / size);
      const empty_row_bottom = size - empty_row;
      return (count_inversions(list) + empty_row_bottom )  % 2 === 1;
    }

     function is_win(list) {
    for (let i = 0; i < list.length - 1; i++) {
      if (list[i] !== i + 1) {
        return false;
      }
    }
    return true;
  }

  function create_playable_game(){
    let list = shuffle(create_tiles_order());
    while (!is_winnable(list) || is_win(list)) {
      list = shuffle(create_tiles_order());
    }
    return list;
  }
  // laisse une tuile bouge QUE si elle est adjacente à la tuile vide
  function is_adjacent(a,b){
    const row_a = Math.floor(a / size);
    const col_a = a % size;
    const row_b = Math.floor(b / size);
    const col_b = b % size;
    return Math.abs(row_a - row_b) + Math.abs(col_a - col_b) === 1;

  }

  function can_move(index){
    return !is_win(tiles) && is_adjacent(index, tiles.indexOf(0));
  }
  
  function create_tile(value,index){
    const tile = document.createElement('div');
    tile.classList.add('grid-tile');
    tile.dataset.index = index;

    if(value === 0){
      return tile;
    }
    tile.textContent = value;

    if(can_move(index)){
      tile.classList.add('is-draggable');
      tile.draggable = true;
    }
    return tile;
  }

  function two_digits(number) {
  return number < 10 ? `0${number}` : `${number}`;
  }

  function format_time(total_seconds) {
  const minutes = Math.floor(total_seconds / 60);
  return `${two_digits(minutes)}:${two_digits(total_seconds % 60)}`;
}
function display_stats() {
  document.querySelector('.stat-moves .stat-value').textContent = moves;
  document.querySelector('.stat-time .stat-value').textContent = format_time(seconds);
}
function start_timer() {
  timer_id = setInterval(() => {
    seconds++;
    display_stats();
  }, 1000);
}
function stop_timer() {
  clearInterval(timer_id);
  timer_id = null;
}
 function display(){
    grid.textContent = '';
    for (let i = 0; i < tiles.length; i++){
      grid.append(create_tile(tiles[i], i));
    }
    winning_layout.hidden = !is_win(tiles);
    display_stats();
 }

 function new_game(){
  stop_timer();
  moves = 0;
  seconds = 0;
  tiles = create_playable_game();
  display();
 }

 function move_tile(index) {
    if (!can_move(index)) {
      return;
    }

    const empty_index = tiles.indexOf(0);
    [tiles[index], tiles[empty_index]] = [tiles[empty_index], tiles[index]];
    moves++;

    if (timer_id === null) {
  start_timer();
}

  if (is_win(tiles)) {
    stop_timer();
    winning_layout.querySelector('.win-meta').textContent =
      `${moves} moves · ${format_time(seconds)}`;
  }

    display();
  }

  function empty_tile(element){
    return element.textContent === '';
  }
   grid.addEventListener('dragstart', (event) => {
      drag_index = Number(event.target.dataset.index);
    });

    grid.addEventListener('dragover', (event) => {
      if (drag_index !== null && empty_tile(event.target)) {
        event.preventDefault();
      }
    });

    grid.addEventListener('drop', (event) => {
      if (drag_index !== null && empty_tile(event.target)) {
        event.preventDefault();
        move_tile(drag_index);
        drag_index = null;
      }
    });

    grid.addEventListener('dragend', () => {
      drag_index = null;
    });

    document.querySelector('#btn-start').addEventListener('click', new_game);
    winning_layout.querySelector('.btn-win').addEventListener('click', new_game);

    new_game();
  });


  window.onerror = (message, source, lineno, colno, error) => {
    console.error(message, source, lineno, colno, error);
    alert('An error occurred, please accept our apologies.');
  };
})();
