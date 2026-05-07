import { useState, useEffect } from 'react';
import { Calendar, Clock, ArrowRightLeft, Info, Globe, Sun, Moon, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster, toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  gregorianToEthiopian, 
  ethiopianToGregorian, 
  getEthiopianTime,
  ETHIOPIAN_MONTHS,
  getCurrentEthiopianDate
} from '@/lib/ethiopian-calendar';

function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ethDate, setEthDate] = useState(getCurrentEthiopianDate(new Date()));
  const [ethTime, setEthTime] = useState(getEthiopianTime(new Date()));

  // Conversion state
  const [gregInput, setGregInput] = useState(new Date().toISOString().split('T')[0]);
  const [ethResult, setEthResult] = useState<any>(null);

  // Use string states to allow flexible input (e.g. single digits, clearing fields)
  const [ethInputDay, setEthInputDay] = useState<string>("1");
  const [ethInputMonth, setEthInputMonth] = useState<string>("1");
  const [ethInputYear, setEthInputYear] = useState<string>("2017");
  const [gregResult, setGregResult] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      setEthDate(getCurrentEthiopianDate(now));
      setEthTime(getEthiopianTime(now));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleGregToEth = () => {
    try {
      const date = new Date(gregInput);
      if (isNaN(date.getTime())) throw new Error("Invalid date");
      const result = gregorianToEthiopian(date.getFullYear(), date.getMonth() + 1, date.getDate());
      setEthResult(result);
      toast.success("Converted to Ethiopian Calendar");
    } catch (e) {
      toast.error("Please enter a valid Gregorian date");
    }
  };

  const handleEthToGreg = () => {
    try {
      const day = parseInt(ethInputDay);
      const month = parseInt(ethInputMonth);
      const year = parseInt(ethInputYear);

      if (isNaN(day) || isNaN(month) || isNaN(year)) {
        toast.error("Please enter valid numeric values for day, month, and year");
        return;
      }

      if (day < 1 || day > 30) {
        if (month === 13 && day > 6) {
          toast.error("Pagume only has 5 or 6 days");
          return;
        }
        if (month !== 13 && day > 30) {
          toast.error("Ethiopian months have max 30 days");
          return;
        }
      }

      const result = ethiopianToGregorian(year, month, day);
      setGregResult(result.toDateString());
      toast.success("Converted to Gregorian Calendar");
    } catch (e) {
      toast.error("Error during conversion. Please check your inputs.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfdfd] text-[#1e293b] font-sans selection:bg-emerald-100">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
        {/* Header Section */}
        <header className="mb-16 text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-semibold mb-6 border border-emerald-100 shadow-sm"
          >
            <Globe className="w-4 h-4 animate-pulse" />
            <span>Habesha Heritage Toolkit</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-slate-900"
          >
            Habesha <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-yellow-500">Chronos</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
          >
            Experience time through the lens of one of the world's oldest civilizations. 
            Accurate conversions for the Ethiopian calendar and local time system.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Clock & Image */}
          <div className="lg:col-span-5 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-none shadow-2xl bg-white overflow-hidden group">
                <div className="h-2 bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500" />
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-700">
                    <Clock className="w-5 h-5 text-emerald-600" />
                    Ethiopian Local Time
                  </CardTitle>
                  <CardDescription>The 12-hour cycle begins at 6:00 AM (Dawn)</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <div className="text-7xl font-mono font-black text-slate-900 mb-3 tabular-nums tracking-tight">
                    {ethTime.formatted}
                  </div>
                  <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-slate-50 border border-slate-100">
                    {ethTime.isDay ? <Sun className="w-5 h-5 text-yellow-500 animate-spin-slow" /> : <Moon className="w-5 h-5 text-indigo-400" />}
                    <span className="font-semibold text-slate-700">{ethTime.period}</span>
                  </div>
                  
                  <div className="mt-10 pt-10 border-t border-slate-100 w-full text-center">
                    <div className="text-xs text-slate-400 uppercase tracking-[0.2em] font-bold mb-2">Today is</div>
                    <div className="text-3xl font-bold text-slate-800">
                      {ETHIOPIAN_MONTHS[ethDate.month - 1]} {ethDate.day}, {ethDate.year}
                    </div>
                    <div className="text-emerald-600/60 text-sm font-medium mt-1">
                      {ethDate.dayOfWeek}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="relative rounded-3xl overflow-hidden shadow-xl aspect-[16/9] group"
            >
              <img 
                src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/0a876d43-0797-4788-8bc9-523ba9d8d6c0/ethiopian-heritage-44fd2fb9-1778156821725.webp" 
                alt="Ethiopian Heritage - Lalibela" 
                className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                <h4 className="text-white font-bold text-xl mb-1">Historical Roots</h4>
                <p className="text-white/80 text-sm max-w-xs">The Ethiopian calendar is based on the ancient Alexandrian calendar.</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Converter */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-7"
          >
            <Card className="border-none shadow-2xl bg-white min-h-[500px] flex flex-col">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-slate-700">
                  <ArrowRightLeft className="w-5 h-5 text-emerald-600" />
                  Smart Calendar Converter
                </CardTitle>
                <CardDescription>Instant conversion with high-precision algorithms.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <Tabs defaultValue="g-to-e" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-10 bg-slate-100 p-1.5 rounded-xl">
                    <TabsTrigger value="g-to-e" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                      Gregorian ➔ Ethiopian
                    </TabsTrigger>
                    <TabsTrigger value="e-to-g" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all">
                      Ethiopian ➔ Gregorian
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="g-to-e" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="space-y-3">
                      <Label htmlFor="greg-date" className="text-slate-600 font-medium">Select Gregorian Date</Label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Input 
                          id="greg-date" 
                          type="date" 
                          value={gregInput}
                          onChange={(e) => setGregInput(e.target.value)}
                          className="flex-1 h-12 text-lg border-slate-200 focus:ring-emerald-500"
                        />
                        <Button onClick={handleGregToEth} className="h-12 px-8 bg-slate-900 hover:bg-emerald-600 transition-colors duration-300 text-white font-bold shadow-lg">
                          Convert Now
                        </Button>
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      {ethResult ? (
                        <motion.div
                          key="eth-result"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="p-8 rounded-2xl bg-emerald-50 border border-emerald-100 relative overflow-hidden"
                        >
                          <div className="relative z-10">
                            <div className="text-xs text-emerald-600 font-bold uppercase tracking-[0.2em] mb-3">Ethiopian Calendar Date</div>
                            <div className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">
                              {ETHIOPIAN_MONTHS[ethResult.month - 1]} {ethResult.day}, {ethResult.year}
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-slate-500 font-medium">
                              <Calendar className="w-4 h-4" />
                              Day: {ethResult.dayOfWeek}
                            </div>
                          </div>
                          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <Globe className="w-32 h-32 text-emerald-600" />
                          </div>
                        </motion.div>
                      ) : (
                        <div className="h-40 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl">
                          <p className="text-slate-400 text-sm">Select a date above to start conversion</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </TabsContent>

                  <TabsContent value="e-to-g" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-slate-600 font-medium">Day (1-30)</Label>
                        <Input 
                          type="number" 
                          min={1} 
                          max={30} 
                          value={ethInputDay}
                          onChange={(e) => setEthInputDay(e.target.value)}
                          placeholder="e.g. 5"
                          className="h-12 text-lg"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-slate-600 font-medium">Month</Label>
                        <select 
                          className="w-full h-12 rounded-md border border-slate-200 bg-background px-3 py-1 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all appearance-none"
                          value={ethInputMonth}
                          onChange={(e) => setEthInputMonth(e.target.value)}
                        >
                          {ETHIOPIAN_MONTHS.map((name, i) => (
                            <option key={name} value={i + 1}>{name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-slate-600 font-medium">Year (EC)</Label>
                        <Input 
                          type="number" 
                          value={ethInputYear}
                          onChange={(e) => setEthInputYear(e.target.value)}
                          placeholder="e.g. 2016"
                          className="h-12 text-lg"
                        />
                      </div>
                    </div>
                    <Button onClick={handleEthToGreg} className="w-full h-14 bg-slate-900 hover:bg-emerald-600 transition-all duration-300 text-white font-bold text-lg shadow-xl">
                      Convert to Gregorian
                    </Button>

                    <AnimatePresence mode="wait">
                      {gregResult ? (
                        <motion.div
                          key="greg-result"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="p-8 rounded-2xl bg-emerald-50 border border-emerald-100 relative overflow-hidden text-center"
                        >
                          <div className="text-xs text-emerald-600 font-bold uppercase tracking-[0.2em] mb-3">Gregorian Calendar Result</div>
                          <div className="text-3xl md:text-4xl font-black text-slate-900">
                            {gregResult}
                          </div>
                        </motion.div>
                      ) : (
                        <div className="h-40 flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl">
                          <p className="text-slate-400 text-sm">Enter Ethiopian date components above</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Features / FAQ Section */}
        <section className="mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Understanding the System</h2>
            <div className="w-16 h-1 bg-emerald-500 mx-auto rounded-full" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <motion.div whileHover={{ y: -5 }} className="p-8 rounded-3xl bg-white shadow-lg border border-slate-50">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 mb-6 shadow-inner">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl mb-4 text-slate-800">13 Months</h3>
              <p className="text-slate-500 leading-relaxed text-sm">
                Known as "13 Months of Sunshine", the year consists of 12 months of 30 days plus a 13th month, <b>Pagumē</b>, which has 5 days (6 in leap years).
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} className="p-8 rounded-3xl bg-white shadow-lg border border-slate-50">
              <div className="w-12 h-12 rounded-2xl bg-yellow-100 flex items-center justify-center text-yellow-600 mb-6 shadow-inner">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl mb-4 text-slate-800">Sunrise Start</h3>
              <p className="text-slate-500 leading-relaxed text-sm">
                The day begins at 6:00 AM (Gregorian). When it's 7:00 AM elsewhere, it's <b>1:00 AM</b> in Ethiopia. The cycle resets every 12 hours at sunset and sunrise.
              </p>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} className="p-8 rounded-3xl bg-white shadow-lg border border-slate-50">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 mb-6 shadow-inner">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-xl mb-4 text-slate-800">Ancient Era</h3>
              <p className="text-slate-500 leading-relaxed text-sm">
                The Ethiopian era (Amete Mihret) is 7-8 years behind the Western era. It follows the Orthodox Church's calculations of the incarnation.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-32 pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">H</div>
            <span className="font-bold text-slate-900">Habesha Chronos</span>
          </div>
          <p className="text-slate-400 text-sm">
            © {new Date().getFullYear()} • Celebrating Ethiopian Heritage through Technology
          </p>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-slate-500 flex items-center gap-2">
              Learn More <ExternalLink className="w-3 h-3" />
            </Button>
          </div>
        </footer>
      </div>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}

export default App;