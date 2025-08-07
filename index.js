require('dotenv').config();
const fs = require('fs');

const rateOfInterest = process.env.HOME_LOAN_ROI;
const principleAmount = process.env.PRINCIPLE_AMOUNT;
const remainingTenure = process.env.TENURE_REMAINING;

const P = principleAmount;
let n = remainingTenure;
const r = (rateOfInterest / 12 / 100);
let E = 31456;

let balance = P;

function calculateEMI() {
    // E = P * r * (((1+r)^n) / ((1+r)^n - 1)))
    const emi = P * r * ((Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    return emi;
}

function calculateTenure(balance = P) {
    // E = emi paid monthly
    // n = log(E / (E - P * r)) / log(1 + r)
    const tenure = Math.log(E / (E - balance * r)) / Math.log(1 + r);
    return Math.round(tenure);
}

function payExtraEMIAtEndOfYear() {
    // E = emi paid monthly
    balance -= E*3;
    n = calculateTenure(balance);
    console.log('tenure', n)
}

function increaseEMIByPercent(percent) {
    E = E + (E * percent / 100);
}


function calculateEMISchedule() {
    // const emi = calculateEMI();
    n = calculateTenure();

    let schedule = [];

    let i = 1;
    while (balance > 0) {
        if (i !== 1 && (i - 1) % 12 === 0) {
            payExtraEMIAtEndOfYear();
            increaseEMIByPercent(10);
        }

        let interestForMonth = balance * r;
        let principalForMonth = E - interestForMonth;
        balance -= principalForMonth;


        schedule.push({
            month: i,
            emi: E.toFixed(2),
            interestPaid: interestForMonth.toFixed(2),
            principalPaid: principalForMonth.toFixed(2),
            balance: balance.toFixed(2)
        });
        i++;
    }


    return schedule;
}


const schedule = calculateEMISchedule();
fs.writeFileSync('./schedule.json', JSON.stringify(schedule, null, 2));