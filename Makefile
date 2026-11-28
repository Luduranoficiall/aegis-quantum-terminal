all:
	g++ -std=c++20 -O3 -pthread main.cpp -o aegis_terminal

run:
	./aegis_terminal --live
