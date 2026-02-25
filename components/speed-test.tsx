"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, Download, Upload, MapPin, Globe, Play, RotateCcw } from "lucide-react";

interface IpInfo {
  ip: string;
  city: string;
  region: string;
  country: string;
  org: string;
}

interface SpeedResult {
  downloadSpeed: number;
  uploadSpeed: number;
  ping: number;
}

export default function SpeedTest() {
  const [isTesting, setIsTesting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ipInfo, setIpInfo] = useState<IpInfo | null>(null);
  const [result, setResult] = useState<SpeedResult | null>(null);

  const fetchIpInfo = useCallback(async () => {
    try {
      const response = await fetch("https://ipapi.co/json/");
      const data = await response.json();
      setIpInfo({
        ip: data.ip,
        city: data.city,
        region: data.region,
        country: data.country_name,
        org: data.org,
      });
    } catch {
      setIpInfo({
        ip: "Unknown",
        city: "Unknown",
        region: "Unknown",
        country: "Unknown",
        org: "Unknown",
      });
    }
  }, []);

  const measureDownloadSpeed = useCallback(async (): Promise<number> => {
    const imageUrl = "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/1200px-Cat03.jpg";
    const fileSize = 1.5 * 1024 * 1024;
    const startTime = performance.now();

    try {
      const response = await fetch(imageUrl + "?cache=" + Date.now(), {
        cache: "no-store",
      });
      await response.blob();
      const endTime = performance.now();
      const duration = (endTime - startTime) / 1000;
      const bitsLoaded = fileSize * 8;
      const speedMbps = bitsLoaded / duration / 1024 / 1024;
      return Math.round(speedMbps * 10) / 10;
    } catch {
      const conn = (navigator as any).connection;
      if (conn?.downlink) {
        return conn.downlink;
      }
      return 0;
    }
  }, []);

  const measureUploadSpeed = useCallback(async (): Promise<number> => {
    const dataSize = 0.5 * 1024 * 1024;
    const data = new Blob([new ArrayBuffer(dataSize)]);
    const startTime = performance.now();

    try {
      await fetch("https://httpbin.org/post", {
        method: "POST",
        body: data,
        cache: "no-store",
      });
      const endTime = performance.now();
      const duration = (endTime - startTime) / 1000;
      const bitsLoaded = dataSize * 8;
      const speedMbps = bitsLoaded / duration / 1024 / 1024;
      return Math.round(speedMbps * 10) / 10;
    } catch {
      return 0;
    }
  }, []);

  const measurePing = useCallback(async (): Promise<number> => {
    const startTime = performance.now();
    try {
      await fetch("https://www.google.com/favicon.ico?" + Date.now(), {
        mode: "no-cors",
        cache: "no-store",
      });
      const endTime = performance.now();
      return Math.round(endTime - startTime);
    } catch {
      return 0;
    }
  }, []);

  const runSpeedTest = useCallback(async () => {
    setIsTesting(true);
    setProgress(0);
    setResult(null);

    await fetchIpInfo();
    setProgress(20);

    const ping = await measurePing();
    setProgress(40);

    const downloadSpeed = await measureDownloadSpeed();
    setProgress(70);

    const uploadSpeed = await measureUploadSpeed();
    setProgress(100);

    setResult({
      downloadSpeed,
      uploadSpeed,
      ping,
    });

    setIsTesting(false);
  }, [fetchIpInfo, measureDownloadSpeed, measureUploadSpeed, measurePing]);

  const reset = useCallback(() => {
    setResult(null);
    setProgress(0);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <Card className="border border-stone-200 shadow-sm bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium text-stone-900 flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Connection Info
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ipInfo ? (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-stone-500">IP Address</span>
                <p className="font-medium text-stone-900">{ipInfo.ip}</p>
              </div>
              <div>
                <span className="text-stone-500">Location</span>
                <p className="font-medium text-stone-900 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {ipInfo.city}, {ipInfo.region}
                </p>
              </div>
              <div>
                <span className="text-stone-500">Country</span>
                <p className="font-medium text-stone-900">{ipInfo.country}</p>
              </div>
              <div>
                <span className="text-stone-500">ISP</span>
                <p className="font-medium text-stone-900">{ipInfo.org}</p>
              </div>
            </div>
          ) : (
            <p className="text-stone-500 text-sm">Click start to load connection info</p>
          )}
        </CardContent>
      </Card>

      <Card className="border border-stone-200 shadow-sm bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium text-stone-900 flex items-center gap-2">
            <Wifi className="w-4 h-4" />
            Speed Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {isTesting && (
            <div className="w-full bg-stone-100 rounded-full h-2">
              <div
                className="bg-stone-800 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {result && (
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-stone-50 rounded-lg">
                <Download className="w-5 h-5 mx-auto mb-2 text-stone-600" />
                <p className="text-2xl font-semibold text-stone-900">
                  {result.downloadSpeed > 0 ? result.downloadSpeed : "--"}
                </p>
                <p className="text-xs text-stone-500">
                  {result.downloadSpeed > 0 ? "Mbps" : ""}
                </p>
                <p className="text-xs text-stone-500 mt-1">Download</p>
              </div>
              <div className="text-center p-4 bg-stone-50 rounded-lg">
                <Upload className="w-5 h-5 mx-auto mb-2 text-stone-600" />
                <p className="text-2xl font-semibold text-stone-900">
                  {result.uploadSpeed > 0 ? result.uploadSpeed : "--"}
                </p>
                <p className="text-xs text-stone-500">
                  {result.uploadSpeed > 0 ? "Mbps" : ""}
                </p>
                <p className="text-xs text-stone-500 mt-1">Upload</p>
              </div>
              <div className="text-center p-4 bg-stone-50 rounded-lg">
                <Wifi className="w-5 h-5 mx-auto mb-2 text-stone-600" />
                <p className="text-2xl font-semibold text-stone-900">
                  {result.ping > 0 ? result.ping : "--"}
                </p>
                <p className="text-xs text-stone-500">
                  {result.ping > 0 ? "ms" : ""}
                </p>
                <p className="text-xs text-stone-500 mt-1">Ping</p>
              </div>
            </div>
          )}

          {isTesting && (
            <p className="text-center text-sm text-stone-500">
              {progress < 30 && "Detecting location..."}
              {progress >= 30 && progress < 50 && "Measuring ping..."}
              {progress >= 50 && progress < 80 && "Testing download speed..."}
              {progress >= 80 && "Testing upload speed..."}
            </p>
          )}

          <div className="flex justify-center gap-3">
            {!result ? (
              <Button
                onClick={runSpeedTest}
                disabled={isTesting}
                className="bg-stone-900 hover:bg-stone-800 text-white"
              >
                {isTesting ? (
                  <>
                    <Wifi className="w-4 h-4 mr-2 animate-pulse" />
                    Testing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start Test
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={reset}
                variant="outline"
                className="border-stone-300 text-stone-700"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Test Again
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-center text-stone-400">
        Results are estimates based on your current connection.
      </p>
    </div>
  );
}
