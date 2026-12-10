function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function roundToDecimalPlaces(value, dp) {
    if (isNaN(value)) return NaN;
    const m = Math.pow(10, dp);
    return Math.round(value * m) / m;
}

window.phaPcGenerators = window.phaPcGenerators || {};

window.phaPcGenerators.findWW = function(q_id) {
    
    let ww, cream, drug, qt;
    
    while (true) {

        ww = roundToDecimalPlaces(getRandomInt(100,25000)/1000,2);
        cream = getRandomInt(1,50)*10;
        drug = ww*cream/100;
        
        if (drug >= 0.5 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `What is the %w/w of a ${cream} g cream that contains ${drug} g of active ingredient?`;
    } else if (c === 1) {
        qt = `There is ${drug} g of a drug in ${cream} g of a cream. What is the %w/w of the cream?`;
    } else {
        qt = `What is the %w/w if there is ${drug} g of active ingedient in a ${cream} g cream?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %w/w we need to know how much active ingredient there would be in 100 g (or 100 mg if the question was all in mg):`+
        `$$ \\frac{${drug} \\text{ g}}{${cream} \\text{ g}} \\times 100 \\text{ g} = ${ww} \\text{ g}$$`+
        `Therefore the strength would be ${ww} %w/w`;
    
    av = `${ww}`
    
    return {
        id: q_id,
        question: qt,
        answer: ww,
        check_val: av,
        goal: "solve",
        solution: at
    };
};    

window.phaPcGenerators.findVV = function(q_id) {
    
    let vv, sol, drug, qt;
    
    while (true) {

        vv = roundToDecimalPlaces(getRandomInt(100,25000)/1000,2);
        sol = getRandomInt(1,50)*10;
        drug = vv*sol/100;
        
        if (drug >= 0.5 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `What is the %v/v of a ${sol} ml solution that contains ${drug} ml of active ingredient?`;
    } else if (c === 1) {
        qt = `There is ${drug} ml of a drug in ${sol} ml of a solution. What is the %v/v of the cream?`;
    } else {
        qt = `What is the %v/v if there is ${drug} ml of active ingedient in a ${sol} ml injection?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %v/v we need to know how much active ingredient there would be in 100 ml (or 100 l if the question was all in l):`+
        `$$ \\frac{${drug} \\text{ ml}}{${sol} \\text{ ml}} \\times 100 \\text{ ml} = ${vv} \\text{ ml}$$`+
        `Therefore the strength would be ${vv} %v/v`;
    
    av = `${vv}`
    
    return {
        id: q_id,
        question: qt,
        answer: vv,
        check_val: av,
        goal: "solve",
        solution: at
    };
};    

window.phaPcGenerators.findWV = function(q_id) {
    
    let wv, sol, drug, qt;
    
    while (true) {

        wv = roundToDecimalPlaces(getRandomInt(100,25000)/1000,2);
        sol = getRandomInt(1,50)*10;
        drug = wv*sol/100;
        
        if (drug >= 0.5 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `What is the %w/v of a ${sol} ml solution that contains ${drug} g of active ingredient?`;
    } else if (c === 1) {
        qt = `There is ${drug} g of a drug in ${sol} ml of a solution. What is the %w/v of the cream?`;
    } else {
        qt = `What is the %w/v if there is ${drug} g of solute in a ${sol} ml solution?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %w/v we need to know how many grams active ingredient there would be in 100 ml:`+
        `$$ \\frac{${drug} \\text{ g}}{${sol} \\text{ ml}} \\times 100 \\text{ ml} = ${wv} \\text{ g}$$`+
        `Therefore the strength would be ${wv} %w/v`;
    
    av = `${wv}`
    
    return {
        id: q_id,
        question: qt,
        answer: wv,
        check_val: av,
        goal: "solve",
        solution: at
    };
}; 

window.phaPcGenerators.findWVmg = function(q_id) {
    
    let wv, sol, drug, qt;
    
    while (true) {

        wv = roundToDecimalPlaces(getRandomInt(100,25000)/1000,2);
        sol = getRandomInt(1,50)*10;
        drug = wv*sol*10;
        
        if (drug < 1000 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    let drugg = drug/1000;
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `What is the %w/v of a ${sol} ml solution that contains ${drug} mg of active ingredient?`;
    } else if (c === 1) {
        qt = `There is ${drug} mg of a drug in ${sol} ml of a solution. What is the %w/v of the cream?`;
    } else {
        qt = `What is the %w/v if there is ${drug} mg of solute in a ${sol} ml solution?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %w/v we need to know how many grams active ingredient there would be in 100 ml:`+
        `<br>Convert the mg in the question to g:`+
        `$$ ${drug} \\text{ mg} = ${drug} \\text{ mg} \\times \\frac{1 \\text{ g}}{1000 \\text{ mg}} = ${drugg} \\text{ g}$$`+
        `$$ \\frac{${drugg} \\text{ g}}{${sol} \\text{ ml}} \\times 100 \\text{ ml} = ${wv} \\text{ g}$$`+
        `Therefore the strength would be ${wv} %w/v`;
    
    av = `${wv}`
    
    return {
        id: q_id,
        question: qt,
        answer: wv,
        check_val: av,
        goal: "solve",
        solution: at
    };
}; 


window.phaPcGenerators.WW = function(q_id) {
    
    let ww, cream, drug, qt;
    
    while (true) {

        ww = roundToDecimalPlaces(getRandomInt(1,50)/2,2);
        cream = getRandomInt(1,50)*10;
        drug = ww*cream/100;
        
        if (drug >= 0.5 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `A ${cream} g cream is marked as ${ww} %w/w. How many grams of active drug does it contain?`;
    } else if (c === 1) {
        qt = `How many grams of active drug are in ${cream} g of a ${ww} %w/w cream?`;
    } else {
        qt = `A cream is ${ww} %w/w. How many grams of active drug are required to produce ${cream} g?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %w/w we know it is the number of grams in 100 grams. We want it out of ${cream} grams:`+
        `$$ \\frac{${ww} \\text{ g}}{100 \\text{ g}} \\times ${cream} \\text{ g} = ${drug} \\text{ g}$$`+
        `Therefore active drug is ${drug} g`;
    
    av = `${drug}`
    
    return {
        id: q_id,
        question: qt,
        answer: drug,
        check_val: av,
        goal: "solve",
        solution: at
    };
};  

window.phaPcGenerators.WV = function(q_id) {
    
    let wv, sol, drug, qt;
    
    while (true) {

        wv = roundToDecimalPlaces(getRandomInt(1,50)/2,2);
        sol = getRandomInt(1,50)*10;
        drug = wv*sol/100;
        
        if (drug >= 0.5 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `How many grams of active ingredient are required to produce a ${sol} ml solution with a strength of ${wv} %w/v?`;
    } else if (c === 1) {
        qt = `A solution is ${wv} %w/v. How many g of active ingredient are in ${sol} ml of this solution?`;
    } else {
        qt = `An injection needs to be ${sol} ml with a strength of ${wv} %w/v. How many grams of active ingredient are required?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %w/v we know it is the number of grams in 100 ml. We want it out of ${sol} ml:`+
        `$$ \\frac{${wv} \\text{ g}}{100 \\text{ ml}} \\times ${sol} \\text{ ml} = ${drug} \\text{ g}$$`+
        `Therefore active drug is ${drug} g`;
    
    av = `${drug}`
    
    return {
        id: q_id,
        question: qt,
        answer: drug,
        check_val: av,
        goal: "solve",
        solution: at
    };
};


window.phaPcGenerators.WVmg = function(q_id) {
    
    let wv, sol, drug, qt;
    
    while (true) {

        wv = roundToDecimalPlaces(getRandomInt(1,25)/2,2);
        sol = getRandomInt(1,50)*10;
        drug = wv*sol*10;
        
        if (drug < 1000 && drug === roundToDecimalPlaces(drug,1)) break;
    }
    let drugg = drug/1000;
    
    let c = getRandomInt(0,2);
    
    if (c === 0) {
        qt = `A ${sol} ml solution is ${wv} %w/v. How many mg of active ingredient does it contain?`;
    } else if (c === 1) {
        qt = `How many milligrams of active ingredient are contained in ${sol} ml of a ${wv} %w/v solution?`;
    } else {
        qt = `You are preparing a ${wv} %w/v solution which needs to be ${sol} ml. How many milligrams of active drug do you require?`;
    }
    qt += `<br>Give you answer to no more than 2 decimal places and only enter the numerical part of the answer.`;
    
    at = `For %w/v we know it is the number of grams in 100 ml. We want it out of ${sol} ml:`+
        `$$ \\frac{${wv} \\text{ g}}{100 \\text{ ml}} \\times ${sol} \\text{ ml} = ${drugg} \\text{ g}$$`+
        `Convert this to mg:`+
        `$$ ${drugg} \\text{ g} = ${drugg} \\text{ g} \\times \\frac{1000 \\text{ mg}}{1 \\text{ g}} = ${drug} \\text{ mg}$$`;
    
    av = `${drug}`
    
    return {
        id: q_id,
        question: qt,
        answer: drug,
        check_val: av,
        goal: "solve",
        solution: at
    };
};
