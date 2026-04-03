class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === '0') return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') {
            this.currentOperand = '0';
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '0' && this.previousOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    alert("Cannot divide by zero");
                    this.clear();
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }
        
        // Handle floating point precision anomalies slightly
        computation = Math.round(computation * 100000000) / 100000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const buttons = document.querySelectorAll('.btn');

const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

function createRipple(event, isSimulated = false, buttonEl = null) {
    const button = isSimulated ? buttonEl : event.currentTarget;
    if (!button) return;
    
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    
    circle.style.width = circle.style.height = `${diameter}px`;
    
    if (isSimulated) {
        circle.style.left = `${button.clientWidth/2 - radius}px`;
        circle.style.top = `${button.clientHeight/2 - radius}px`;
    } else {
        const rect = button.getBoundingClientRect();
        circle.style.left = `${event.clientX - rect.left - radius}px`;
        circle.style.top = `${event.clientY - rect.top - radius}px`;
    }
    
    circle.classList.add('ripple');
    
    const existingRipple = button.getElementsByClassName('ripple')[0];
    if (existingRipple) {
        existingRipple.remove();
    }
    
    button.appendChild(circle);
}

buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        createRipple(e);
        
        const action = button.dataset.action;
        const value = button.innerText;
        
        if (action === 'number') {
            calculator.appendNumber(value);
            calculator.updateDisplay();
        } else if (action === 'operator') {
            calculator.chooseOperation(value);
            calculator.updateDisplay();
        } else if (action === 'clear') {
            calculator.clear();
            calculator.updateDisplay();
        } else if (action === 'delete') {
            calculator.delete();
            calculator.updateDisplay();
        } else if (action === 'calculate') {
            calculator.compute();
            calculator.updateDisplay();
        }
    });
});

document.addEventListener('keydown', e => {
    let targetButton = null;
    
    if (e.key >= 0 && e.key <= 9 || e.key === '.') {
        calculator.appendNumber(e.key);
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.innerText === e.key);
    }
    if (e.key === '=' || e.key === 'Enter') {
        e.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.dataset.action === 'calculate');
    }
    if (e.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.dataset.action === 'delete');
    }
    if (e.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.dataset.action === 'clear');
    }
    if (e.key === '+' || e.key === '-') {
        calculator.chooseOperation(e.key);
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.innerText === e.key);
    }
    if (e.key === '*' || e.key === 'x') {
        calculator.chooseOperation('×');
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.innerText === '×');
    }
    if (e.key === '/') {
        calculator.chooseOperation('÷');
        calculator.updateDisplay();
        targetButton = Array.from(buttons).find(btn => btn.innerText === '÷');
    }
    
    if (targetButton) {
        simulateClick(targetButton);
    }
});

function simulateClick(button) {
    if(!button) return;
    
    button.classList.add('active');
    createRipple(null, true, button);
    
    setTimeout(() => {
        button.classList.remove('active');
    }, 150);
}
