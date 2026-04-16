import { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { Video, Camera, Shield, AlertTriangle, CheckCircle, XCircle, Activity } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LiveDetection = () => {

  const webcamRef = useRef(null);

  const [isDetecting, setIsDetecting] = useState(false);
  const [currentPrediction, setCurrentPrediction] = useState(null);
  const [detectionHistory, setDetectionHistory] = useState([]);

  const [stats, setStats] = useState({
    real:0,
    fake:0,
    total:0
  });

  const [isLoading, setIsLoading] = useState(false);


  useEffect(()=>{

    fetchDetectionHistory();

  },[]);


  const fetchDetectionHistory = async()=>{

    try{

      const response = await axios.get(`${API}/detection/history?limit=20`);

      setDetectionHistory(response.data);

      calculateStats(response.data);

    }catch(error){

      console.error("History error:",error);

    }

  }


  const calculateStats = (history)=>{

    const real = history.filter(d=>d.prediction==="REAL").length;
    const fake = history.filter(d=>d.prediction==="FAKE").length;

    setStats({
      real,
      fake,
      total:history.length
    });

  }



  const handleDetection = useCallback(async()=>{

    if(!isDetecting || isLoading) return;

    const imageSrc = webcamRef.current?.getScreenshot();

    if(!imageSrc) return;

    setIsLoading(true);

    try{

      const response = await axios.post(`${API}/detection/detect`,{
        image_data:imageSrc
      });

      const result = response.data;

      setCurrentPrediction(result);

      const updatedHistory = [result,...detectionHistory.slice(0,19)];

      setDetectionHistory(updatedHistory);

      calculateStats(updatedHistory);

    }catch(error){

      console.error("Detection error:",error);

    }finally{

      setIsLoading(false);

    }

  },[isDetecting,isLoading,detectionHistory]);



  useEffect(()=>{

    let interval;

    if(isDetecting){

      interval = setInterval(handleDetection,2000);

    }

    return ()=>clearInterval(interval);

  },[isDetecting,handleDetection]);



  const toggleDetection = ()=>{

    setIsDetecting(!isDetecting);

    if(!isDetecting){

      setCurrentPrediction(null);

    }

  }



  const getPredictionColor = (prediction)=>{

    return prediction==="REAL" ? "text-green-400" : "text-red-400";

  }


  const getPredictionBg = (prediction)=>{

    return prediction==="REAL"
      ? "bg-green-500/20 border-green-500/50"
      : "bg-red-500/20 border-red-500/50";

  }



  return(

    <div className="space-y-6" data-testid="live-detection-page">

      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Live Face Detection</h2>
        <p className="text-gray-400">Real-time anti-spoofing detection using your camera</p>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2 space-y-4">


          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">


            <div className="flex items-center justify-between mb-4">

              <div className="flex items-center space-x-2">
                <Video className="w-5 h-5 text-blue-400"/>
                <h3 className="text-lg font-semibold text-white">Camera Feed</h3>
              </div>

              <button
                onClick={toggleDetection}
                className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center space-x-2 ${
                  isDetecting
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >

                {isDetecting ? (
                  <>
                    <XCircle className="w-4 h-4"/>
                    <span>Stop Detection</span>
                  </>
                ):(
                  <>
                    <Camera className="w-4 h-4"/>
                    <span>Start Detection</span>
                  </>
                )}

              </button>

            </div>



            <div className="relative bg-black rounded-lg overflow-hidden" style={{aspectRatio:'16/9'}}>

              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover"
                mirrored={true}
              />



              {isDetecting && (

                <div className="absolute inset-0 border-4 border-blue-500 animate-pulse pointer-events-none">

                  <div className="absolute top-4 left-4 bg-blue-500/90 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2">

                    <Activity className="w-4 h-4 animate-pulse"/>

                    <span>Detecting...</span>

                  </div>

                </div>

              )}



              {currentPrediction && isDetecting && (

                <div className={`absolute top-4 right-4 ${getPredictionBg(currentPrediction.prediction)} border-2 rounded-lg p-4 backdrop-blur-sm`}>

                  <div className="flex items-center space-x-2 mb-2">

                    {currentPrediction.prediction==="REAL"
                      ? <CheckCircle className="w-6 h-6 text-green-400"/>
                      : <AlertTriangle className="w-6 h-6 text-red-400"/>
                    }

                    <span className={`text-xl font-bold ${getPredictionColor(currentPrediction.prediction)}`}>

                      {currentPrediction.prediction}

                    </span>

                  </div>


                  <div className="text-sm text-gray-300">

                    Confidence: <span className="font-semibold text-white">

                      {(currentPrediction.confidence*100).toFixed(1)}%

                    </span>

                  </div>


                  <div className="text-xs text-gray-400 mt-1">

                    {currentPrediction.processing_time} ms

                  </div>

                </div>

              )}

            </div>


            {!isDetecting && (

              <div className="mt-4 text-center text-gray-400 text-sm">

                <Shield className="w-12 h-12 mx-auto mb-2 opacity-50"/>

                Click "Start Detection" to begin real-time face anti-spoofing analysis

              </div>

            )}

          </div>



          {currentPrediction && (

            <div className={`${getPredictionBg(currentPrediction.prediction)} border-2 rounded-lg p-6`}>

              <h4 className="text-lg font-semibold text-white mb-4">Latest Detection Result</h4>

              <div className="grid grid-cols-3 gap-4">

                <div>

                  <div className="text-sm text-gray-400 mb-1">Classification</div>

                  <div className={`text-2xl font-bold ${getPredictionColor(currentPrediction.prediction)}`}>

                    {currentPrediction.prediction}

                  </div>

                </div>


                <div>

                  <div className="text-sm text-gray-400 mb-1">Confidence</div>

                  <div className="text-2xl font-bold text-white">

                    {(currentPrediction.confidence*100).toFixed(1)}%

                  </div>

                </div>


                <div>

                  <div className="text-sm text-gray-400 mb-1">Processing Time</div>

                  <div className="text-2xl font-bold text-white">

                    {currentPrediction.processing_time} ms

                  </div>

                </div>

              </div>

            </div>

          )}

        </div>



        <div className="space-y-4">

          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6">

            <h3 className="text-lg font-semibold text-white mb-4">Session Statistics</h3>

            <div className="space-y-4">

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Total Detections</span>
                <span className="text-white font-semibold">{stats.total}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">REAL Detected</span>
                <span className="text-green-400 font-semibold">{stats.real}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">FAKE Detected</span>
                <span className="text-red-400 font-semibold">{stats.fake}</span>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};

export default LiveDetection;