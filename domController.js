// function that creates the board as squares and add specefic classes to those squares according to its properties(hit,miss ..)
export function renderBoard(containerElement,gameboardInstance,isEnemy = false){

    containerElement.innerHTML = '';
    for (let y=0; y<10; y++) {
        for (let x=0; x<10; x++){
            const square = document.createElement('div');
            square.classList.add('grid-square');
            square.dataset.x=x;
            square.dataset.y=y;
            
            const isMiss = gameboardInstance.missedShots.some( (coords) => coords[0] === x && coords[1] === y );
            const isHit = gameboardInstance.successfulHits.some( (coords) => coords[0] === x && coords[1] === y );
            const hasShip = gameboardInstance.ships.some( 
                (shipObj) => {
                    const {ship, x: shipX, y: shipY, orientation} = shipObj;
                    if (orientation === 'horizontal' && shipY === y && shipX<=x && x < shipX + ship.length) return true;
                    if (orientation === 'vertical' && shipX === x && shipY<=y && y < shipY + ship.length) return true;
                    return false;
                }
            );

            if (isHit) {
                square.classList.add('hit');
            }else if (isMiss) {
                square.classList.add('miss');
            }else if (hasShip && !isEnemy) {
                square.classList.add('ship');
            }
            containerElement.appendChild(square);

        }
    }
}