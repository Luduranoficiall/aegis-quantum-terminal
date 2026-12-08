CXX = g++
CXXFLAGS = -std=c++20 -O3 -pthread
SRC = engine/aegis_quantum_terminal.cpp
BIN = engine/aegis_terminal

all: $(BIN)

$(BIN): $(SRC)
	$(CXX) $(CXXFLAGS) $(SRC) -o $(BIN)

run: $(BIN)
	cd engine && ./aegis_terminal --live

clean:
	rm -f $(BIN)

.PHONY: all run clean
