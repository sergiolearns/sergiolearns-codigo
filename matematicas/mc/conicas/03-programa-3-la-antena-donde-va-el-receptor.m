% Programa 3: la antena, ¿dónde va el receptor?
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
% Programa 3: la parábola de la antena
diametro = 60; hondo = 7.5;            % en cm
x0 = diametro/2;                       % el borde pasa por (x0, hondo)
p = x0^2/(4*hondo)                     % de x^2 = 4py con ese punto
fprintf('Receptor a %g cm del fondo; parábola x^2 = %gy\n', p, 4*p)
fprintf('Directriz y = %g; lado recto %g cm\n', -p, 4*p)
% ¿y si el plato fuera más hondo? la misma cuenta con un vector de hondos
hondos = [5 7.5 10 15];
focos = x0^2 ./ (4*hondos)             % ./ divide elemento a elemento
