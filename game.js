//ship class
export class ship{

    constructor(length,coordX,coordY){
        this.length=length;
        this.hits=0;
    }

    hit(){
        this.hits+=1;
        return this.hits;
    }

    isSunk(){
        return this.length <= this.hits;
    }

}

//gameboard class
export class GameBoard{
    
    constructor(){
        this.ships=[];
        this.missedShots=[];
        this.successfulHits = [];
    }

    placeShip(x, y, len, orientation = 'horizontal') {
       
        if (orientation === 'horizontal' && x + len > 10) return false;
        if (orientation === 'vertical' && y + len > 10) return false;

        for (let i = 0; i < len; i++) {
            let checkX = orientation === 'horizontal' ? x + i : x;
            let checkY = orientation === 'vertical' ? y + i : y;

            const isOccupied = this.ships.some((shipObj) => {
                const { ship, x: shipX, y: shipY, orientation: shipOrient } = shipObj;
                if (shipOrient === 'horizontal') {
                    return checkY === shipY && checkX >= shipX && checkX < shipX + ship.length;
                } else {
                    return checkX === shipX && checkY >= shipY && checkY < shipY + ship.length;
                }
            });

            if (isOccupied) return false; 
        }

       
        const placedShip = new ship(len);
        this.ships.push({
            ship: placedShip,
            x: x,
            y: y,
            orientation: orientation
        });
        
        return true; 
    }



    receiveAttack(x, y) {
        let hitDetected = false;
        this.ships.forEach((shipObj) =>{
            const {ship, x: shipX, y: shipY , orientation} = shipObj;

            if (orientation === 'horizontal') {

                if ( y === shipY && x>= shipX && x< shipX + ship.length){
                    ship.hit();
                    hitDetected = true;
                }
            }else if (orientation === 'vertical'){
                if (x === shipX && y >= shipY && y < shipY + ship.length) {
                    ship.hit();
                    hitDetected = true;
                }
            }
        });

        if(!hitDetected){
            this.missedShots.push([x,y]);
        }else{
            this.successfulHits.push([x,y]);
        }
    }

    allShipsSunk(){
        return this.ships.every(shipObj => shipObj.ship.isSunk());
    }
}

//player class
export class player{
    constructor(name, type = 'real'){
        this.name = name;
        this.type = type;
        this.GameBoard = new GameBoard();
    }
}