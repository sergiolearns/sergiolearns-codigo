% Lo mismo en MATLAB: las cuentas de la teoría
% Del artículo «Integral doble y en polares — teoría con un montículo de tierra, rebanadas, cambio de orden y una pista circular (y los camiones que calculé a ojo)»
% https://sergiolearns.com/integral-doble-y-polares/

syms x y
f = 3 - x^2/8 - y^2/4;              % el montículo del solar
A = int(f, y, 0, 2)                 % la integral de dentro: área de una rebanada
V = int(int(f, y, 0, 2), x, 0, 4)   % el volumen
media = V/(4*2)                     % altura media: volumen entre área


syms x y
rampa = int(int(6 - 2*x - y, y, 0, 6 - 2*x), x, 0, 3)   % la rampa
area  = int(int(1, y, x^2, sqrt(x)), x, 0, 1)            % entre y = x^2 e y = sqrt(x)
orden = int(int(exp(y^2), x, 0, y), y, 0, 1)            % el orden que sí se puede


syms r t
monticulo = int(int((2 - r^2/8)*r, r, 0, 4), t, 0, 2*pi)    % ¡la r de dA!
cardioide = int((1 + cos(t))^2, t, 0, 2*pi)/2                % área en polares
q = integral2(@(x, y) 6 - 2*x - y, 0, 3, 0, @(x) 6 - 2*x)   % la rampa, en número
