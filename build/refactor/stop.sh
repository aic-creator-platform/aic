#!/usr/bin/env bash
# Stop the AIC app listening on a port: confirm with curl that the port serves the AIC app, then end that PID.
port="$1"
pid=$(netstat -ano | grep LISTENING | grep -E "[:.]$port " | awk '{print $5}' | head -1)
if [ -z "$pid" ]; then echo "nothing listening on $port"; exit 0; fi
if curl -s "http://127.0.0.1:$port/sign-in" | grep -q "AIC Creator Platform"; then
  taskkill //PID "$pid" //F
else
  echo "port $port is not the AIC app (PID $pid); left alone"; exit 1
fi
