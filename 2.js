const dot = (a, b) => a.reduce((sum, x, i) =>
    // console.log("a:", a, "b:", b, "x:", x, "i:", i, "b[i]:", b[i], "sum:", sum);
    // return
    sum + b[i] , 0);

let b=[1,2,3,4,5];
console.log("elllo")
console.log(dot(b,b))