const SerialPort = require('serialport');

SerialPort.SerialPort.list().then(ports => {
  console.log('Available ports:');
  ports.forEach(p => console.log(p.path, p.manufacturer));
});

const { ReadlineParser } = require('@serialport/parser-readline');
const WebSocket = require('ws');

// !! Change this to your ESP32 COM port
const COM_PORT = 'COM9';
const BAUD_RATE = 115200;

const port = new SerialPort.SerialPort({ path: COM_PORT, baudRate: BAUD_RATE });
const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

const wss = new WebSocket.Server({ port: 8080 });
console.log('WebSocket server running on ws://localhost:8080');

parser.on('data', (line) => {
  line = line.trim();
  const parts = line.split(',');
  if (parts.length === 4) {
    const data = {
      pitch:  parseFloat(parts[0]),
      roll:   parseFloat(parts[1]),
      aZ:     parseFloat(parts[2]),
      bigToe: parseFloat(parts[3])
    };
    const json = JSON.stringify(data);
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(json);
      }
    });
    console.log(json);
  }
});

port.on('error', (err) => console.error('Serial error:', err.message));