% Programa 1: la caja con base cuadrada
% Del artículo «Extremos y optimización — práctica con MATLAB: la caja más barata, el hessiano en un bucle y Lagrange en un dibujo (y las raíces complejas que me asustaron)»
% https://sergiolearns.com/extremos-y-optimizacion-practica/

syms x
C = 4*x^2 + 64/x;                % coste con base cuadrada (z = 16/x^2 ya sustituido)
dC = diff(C, x)                  % la derivada
n = expand(dC*x^2)               % se multiplica por x^2: queda un polinomio
raices = solve(n == 0, x)        % sus tres raíces (MATLAB trabaja en los complejos)
r = double(raices);              % a números
xc = r(imag(r) == 0)             % solo las reales: el punto crítico
segunda = subs(diff(C, x, 2), x, xc)    % C''(xc): positiva = mínimo
candidatos = [1 xc 3];           % extremos del intervalo y punto crítico
valores = double(subs(C, x, candidatos))
fplot(C, [0.5 4])
hold on
plot(candidatos, valores, 'ro')
axis([0.5 4 30 100])
xlabel('x (dm)')
ylabel('coste (céntimos)')
title('La caja con base cuadrada')
