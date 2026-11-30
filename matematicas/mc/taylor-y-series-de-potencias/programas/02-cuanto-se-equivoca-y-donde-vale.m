% Programa 2: cuánto se equivoca y dónde vale
% Del artículo «Taylor y series de potencias — práctica con MATLAB: polinomios que se pegan al seno, un error que se mide punto a punto y un seno programado como el de la calculadora (y el Order que no es el grado)»
% https://sergiolearns.com/taylor-y-series-de-potencias-practica/

% Parte 1: la cota del error para e^0.3, grado a grado
x0 = 0.3;
for n = 1:4
    % M = 2 porque todas las derivadas de e^x valen e^z < e^0.3 < 2
    cota = 2*x0^(n+1)/factorial(n+1);
    fprintf('n = %d: cota = %.7f\n', n, cota);
end
P4 = 1 + x0 + x0^2/2 + x0^3/6 + x0^4/24;   % el polinomio de grado 4
error_real = abs(exp(x0) - P4)

% Parte 2: ¿dónde cruza 0.001 el error de verdad de sin(x) ≈ x - x^3/6?
e = @(t) abs(sin(t) - (t - t.^3/6));     % el error en cada punto
corte = fzero(@(t) e(t) - 0.001, 0.7)    % donde error - 0.001 = 0
cota = 0.12^(1/5)                        % lo que garantiza Lagrange

t = linspace(-1.2, 1.2, 241);   % 241 puntos entre -1.2 y 1.2
plot(t, e(t))                    % e trabaja con vectores gracias a los puntos
hold on
plot([-1.2 1.2], [0.001 0.001], '--')   % la línea horizontal del tope
axis([-1.2 1.2 0 0.003])
xlabel('x')
ylabel('error')
hold off
