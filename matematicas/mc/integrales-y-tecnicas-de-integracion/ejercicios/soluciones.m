% Comprobación de las seis preguntas tipo examen
% Del artículo «Integrales y técnicas de integración — ejercicios tipo examen con test de cuatro opciones, la resolución escrita y cómo descartar las otras (y la opción buena que estaba escrita de otra forma)»
% https://sergiolearns.com/integrales-y-tecnicas-de-integracion-ejercicios/
syms x
F = [x^4 + 6/x + 2*x, exp(4*x)/4 + 2*sin(x/2), -1/(x^2 + 3*x + 1), ...
     (x - 1)*sqrt(2*x + 1)/3, x*sin(3*x)/3 + cos(3*x)/9, 2*log(x - 2) + 3*log(x + 1)];
f = [4*x^3 - 6/x^2 + 2, exp(4*x) + cos(x/2), (2*x + 3)/(x^2 + 3*x + 1)^2, ...
     x/sqrt(2*x + 1), x*cos(3*x), (5*x - 4)/(x^2 - x - 2)];
dif = double(subs(diff(F, x) - f, x, 4))
