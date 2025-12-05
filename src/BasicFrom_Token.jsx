import { useState, useEffect, useRef } from "react";
import "./BasicForm.css";
import { BaseURl } from "./Networking/APIs/NWconfig";
import { securityTypes } from "./Datas";
import { Country, State, City } from "country-state-city";
import { StateList } from "./Datas";
import logo from "../Images/logo.png";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sameAsBilling, setSameAsBilling] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [copiedWeeks, setCopiedWeeks] = useState({});
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [serviceStates, setServiceStates] = useState([]);
  const [serviceCities, setServiceCities] = useState([]);
  const [turnstileToken, setTurnstileToken] = useState("");

  const initialFormData = {
    Company_Name: "",
    First_Name: "",
    Last_Name: "",
    Mobile: "",
    Email: "",
    Security_Type: "",
    No_of_Guards: "1",
    Job_Description: "",
    Start_Date: "",
    End_Date: "",
    Start_Time: "",
    End_Time: "",
    Location_Business_Name: "",
    Street: "",
    City: "",
    State: "",
    Zip_Code: "",
    Country: "",
    Service_Loc_Business: "",
    Service_Street: "",
    Service_City: "",
    Service_State: "",
    Service_Zip_Code: "",
    Service_Country: "United States",
    "is_24/7": false,
    is_per_day: false,
    hours_per_day: "",
    total_hours: "",
  };
  const [formData, setFormData] = useState(initialFormData);
  const [dailySchedules, setDailySchedules] = useState([]);
  const formatHours = (hours) => {
    if (!hours || hours === "") return "";
    const num = parseFloat(hours);
    return isNaN(num) ? "" : num.toFixed(2);
  };

  const parseLocalDate = (dateString) => {
    if (!dateString) return new Date();

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day, 0, 0, 0, 0);
    return date;
  };

  const generateDateRange = (startDate, endDate) => {
    if (!startDate || !endDate) return [];

    const start = parseLocalDate(startDate);
    const end = parseLocalDate(endDate);

    const dates = [];
    let currentDate = new Date(start);

    while (currentDate <= end) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
  };

  const groupSchedulesByWeek = (schedules) => {
    const weeks = {};

    schedules.forEach((schedule) => {
      const date = parseLocalDate(schedule.date);
      const weekNumber = getWeekNumber(date);
      const weekKey = `${date.getFullYear()}-W${weekNumber}`;

      if (!weeks[weekKey]) {
        weeks[weekKey] = {
          weekNumber,
          year: date.getFullYear(),
          startDate: schedule.date,
          schedules: [],
        };
      }

      weeks[weekKey].schedules.push(schedule);
    });

    Object.keys(weeks).forEach((weekKey) => {
      weeks[weekKey].schedules.sort(
        (a, b) => parseLocalDate(a.date) - parseLocalDate(b.date)
      );
    });

    return weeks;
  };

  const getWeekNumber = (date) => {
    const d = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    );
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  };

  const handleCopyWeekToggle = (checked, currentWeekKey) => {
    setCopiedWeeks((prev) => ({ ...prev, [currentWeekKey]: checked }));

    if (checked) {
      copyPreviousWeekToCurrent(currentWeekKey);
    } else {
      clearCurrentWeekSchedule(currentWeekKey);
    }
  };

  const copyPreviousWeekToCurrent = (targetWeekKey) => {
    const weeks = groupSchedulesByWeek(dailySchedules);
    const weekKeys = Object.keys(weeks).sort();

    const targetWeekIndex = weekKeys.indexOf(targetWeekKey);
    if (targetWeekIndex <= 0) return;

    const sourceWeekKey = weekKeys[targetWeekIndex - 1];
    const sourceWeek = weeks[sourceWeekKey];

    const updatedSchedules = [...dailySchedules];

    sourceWeek.schedules.forEach((sourceSchedule) => {
      const sourceDate = parseLocalDate(sourceSchedule.date);
      const targetDate = new Date(sourceDate);
      targetDate.setDate(sourceDate.getDate() + 7);

      const targetDateStr = targetDate.toISOString().split("T")[0];
      const existingIndex = updatedSchedules.findIndex(
        (s) => s.date === targetDateStr
      );

      const newSchedule = {
        ...sourceSchedule,
        date: targetDateStr,
        day: targetDate.toLocaleDateString("en-US", { weekday: "long" }),
      };

      if (existingIndex !== -1) {
        updatedSchedules[existingIndex] = newSchedule;
      }
    });

    setDailySchedules(updatedSchedules);
  };

  const clearCurrentWeekSchedule = (targetWeekKey) => {
    const weeks = groupSchedulesByWeek(dailySchedules);
    const targetWeek = weeks[targetWeekKey];
    if (!targetWeek) return;

    const updatedSchedules = dailySchedules.map((schedule) => {
      const isInTargetWeek = targetWeek.schedules.some(
        (s) => s.date === schedule.date
      );

      if (isInTargetWeek) {
        return {
          ...schedule,
          start_time: "",
          end_time: "",
          hours_per_day: "",
          hours_input: "",
        };
      }
      return schedule;
    });

    setDailySchedules(updatedSchedules);
  };

  const canCopyToSubsequentWeeks = (weekKey, weekKeys) => {
    const currentIndex = weekKeys.indexOf(weekKey);
    return currentIndex < weekKeys.length - 1;
  };

  useEffect(() => {
    if (formData.is_per_day && formData.Start_Date && formData.End_Date) {
      const dates = generateDateRange(formData.Start_Date, formData.End_Date);

      const newSchedules = dates.map((date) => {
        const localDateString = getLocalDateString(date);
        const existingSchedule = dailySchedules.find(
          (s) => s.date === localDateString
        );

        return (
          existingSchedule || {
            date: localDateString,
            day: date.toLocaleDateString("en-US", { weekday: "long" }),
            start_time: "",
            end_time: "",
            hours_per_day: "",
            hours_input: "",
            enabled: true,
          }
        );
      });

      setDailySchedules(newSchedules);

      debugDateRange(formData.Start_Date, formData.End_Date);
    }
  }, [formData.Start_Date, formData.End_Date, formData.is_per_day]);

  const initializeLocation = () => {
    const allCountries = Country.getAllCountries();
    setCountries(allCountries);

    const us = allCountries.find((c) => c.name === "United States");
    if (us) {
      const statesList = State.getStatesOfCountry(us.isoCode);

      const formattedStates = statesList.map((s) => ({
        name: s.name,
        isoCode: s.isoCode,
      }));

      setStates(formattedStates);
      setServiceStates(formattedStates);

      const defaultState =
        formattedStates.find((s) => s.name === "California") ||
        formattedStates[0];

      let citiesList = [];
      if (defaultState?.isoCode) {
        citiesList = City.getCitiesOfState(us.isoCode, defaultState.isoCode);
      }

      setCities(citiesList);
      setServiceCities(citiesList);

      setFormData((prev) => ({
        ...prev,
        Country: us.name,
        State: defaultState?.name || "",
        City: citiesList.length > 0 ? citiesList[0].name : "",
        Service_Country: us.name,
        Service_State: defaultState?.name || "",
        Service_City: citiesList.length > 0 ? citiesList[0].name : "",
      }));
    }
  };

  useEffect(() => {
    initializeLocation();

    // Load Cloudflare Turnstile script
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    return () => {
      // Cleanup
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    const usStates = State.getStatesOfCountry("US");
    setServiceStates(usStates);
  }, []);

  const handleCountryChange = (e) => {
    const countryIsoCode = e.target.value;
    const countryName =
      countries.find((c) => c.isoCode === countryIsoCode)?.name || "";

    const statesList = State.getStatesOfCountry(countryIsoCode);
    setStates(statesList);

    setFormData((prev) => ({
      ...prev,
      Country: countryName,
      State: "",
      City: "",
    }));
  };

  const handleStateChange = (e) => {
    const selectedValue = e.target.value;

    const stateLabel =
      StateList.find((s) => s.value === selectedValue)?.label || "";
    setFormData((prev) => ({
      ...prev,
      State: stateLabel,
    }));

    setFormData((prev) => ({
      ...prev,
      City: "",
    }));
  };

  const handleServiceStateChange = (e) => {
    const selectedState = e.target.value;

    setFormData((prev) => ({
      ...prev,
      Service_State: selectedState,
      Service_City: "",
    }));
  };

  const handleSameAsBillingChange = (e) => {
    const checked = e.target.checked;
    setSameAsBilling(checked);

    const us = countries.find((c) => c.name === "United States");

    if (checked) {
      setFormData((prevData) => ({
        ...prevData,
        Service_Loc_Business: prevData.Location_Business_Name,
        Service_Street: prevData.Street,
        Service_City: prevData.City,
        Service_State: prevData.State,
        Service_Zip_Code: prevData.Zip_Code,
        Service_Country: prevData.Country,
      }));

      setServiceStates(StateList.filter((s) => s.value));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        Service_Loc_Business: "",
        Service_Street: "",
        Service_City: "",
        Service_State: "",
        Service_Zip_Code: "",
        Service_Country: us ? us.name : "",
      }));

      setServiceStates(StateList.filter((s) => s.value));
      setServiceCities([]);
    }
  };

  useEffect(() => {
    const allCountries = Country.getAllCountries();
    setCountries(allCountries);

    const us = allCountries.find((c) => c.name === "United States");
    if (us) {
      setSelectedCountry(us.isoCode);
    }
  }, []);

  const getUserTimezone = () => {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  };

  const getLocalDateString = (date = new Date()) => {
    try {
      const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      );
      return localDate.toISOString().split("T")[0];
    } catch (error) {
      const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
      return local.toISOString().split("T")[0];
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDailyScheduleChange = (index, field, value) => {
    const updatedSchedules = [...dailySchedules];

    if (field === "hours_per_day") {
      updatedSchedules[index][field] = value;
    } else {
      updatedSchedules[index][field] = value;
    }

    if (field === "start_time" || field === "hours_per_day") {
      const schedule = updatedSchedules[index];
      if (schedule.start_time && schedule.hours_per_day) {
        const startTime = schedule.start_time;
        const hours = parseFloat(schedule.hours_per_day);

        if (!isNaN(hours)) {
          const [startH, startM] = startTime.split(":").map(Number);
          const startDate = new Date(1970, 0, 1, startH, startM);
          const endDate = new Date(
            startDate.getTime() + hours * 60 * 60 * 1000
          );
          const endH = String(endDate.getHours()).padStart(2, "0");
          const endM = String(endDate.getMinutes()).padStart(2, "0");
          updatedSchedules[index].end_time = `${endH}:${endM}`;
        }
      }
    }

    if (field === "start_time" || field === "end_time") {
      const schedule = updatedSchedules[index];
      if (schedule.start_time && schedule.end_time) {
        const start = new Date(`1970-01-01T${schedule.start_time}`);
        const end = new Date(`1970-01-01T${schedule.end_time}`);
        let diffMs = end - start;
        if (diffMs < 0) {
          diffMs += 24 * 60 * 60 * 1000;
        }
        const hours = parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
        updatedSchedules[index].hours_per_day = hours;

        delete updatedSchedules[index].hours_input;
      }
    }

    setDailySchedules(updatedSchedules);
  };

  const toggleDayEnabled = (index) => {
    const updatedSchedules = [...dailySchedules];
    updatedSchedules[index].enabled = !updatedSchedules[index].enabled;
    setDailySchedules(updatedSchedules);
  };

  const handleHoursInputChange = (index, value) => {
    const updatedSchedules = [...dailySchedules];
    updatedSchedules[index].hours_input = value;
    setDailySchedules(updatedSchedules);
  };

  const handleHoursInputBlur = (index) => {
    const updatedSchedules = [...dailySchedules];
    const raw = updatedSchedules[index].hours_input;
    if (raw === undefined) return;
    const normalized = raw ? raw.replace(/\s/g, "").replace(/\./g, ":") : "";
    const decimalValue = convertHHMMToDecimal(normalized);
    if (decimalValue === "") return;
    updatedSchedules[index].hours_per_day = decimalValue;
    delete updatedSchedules[index].hours_input;

    const schedule = updatedSchedules[index];
    if (schedule.start_time && schedule.hours_per_day) {
      const [startH, startM] = schedule.start_time.split(":").map(Number);
      const startDate = new Date(1970, 0, 1, startH, startM);
      const endDate = new Date(
        startDate.getTime() + schedule.hours_per_day * 60 * 60 * 1000
      );
      const endH = String(endDate.getHours()).padStart(2, "0");
      const endM = String(endDate.getMinutes()).padStart(2, "0");
      schedule.end_time = `${endH}:${endM}`;
    }

    setDailySchedules(updatedSchedules);
  };

  const calculateTotalHours = () => {
    return dailySchedules
      .filter((schedule) => schedule.enabled)
      .reduce((total, schedule) => {
        return total + parseFloat(schedule.hours_per_day || 0);
      }, 0)
      .toFixed(2);
  };

  const validateForm = () => {
    const errors = {};

    if (formData.is_per_day) {
      const enabledDays = dailySchedules.filter((schedule) => schedule.enabled);
      if (enabledDays.length === 0) {
        errors.dailySchedules =
          "At least one day must be enabled and have schedule.";
      }

      enabledDays.forEach((schedule, index) => {
        if (!schedule.start_time) {
          errors[
            `start_time_${index}`
          ] = `Start time is required for ${schedule.date}`;
        }
        if (!schedule.end_time) {
          errors[
            `end_time_${index}`
          ] = `End time is required for ${schedule.date}`;
        }
        if (
          !schedule.hours_per_day ||
          parseFloat(schedule.hours_per_day) <= 0
        ) {
          errors[
            `hours_${index}`
          ] = `Valid hours are required for ${schedule.date}`;
        }
      });
    }

    if (formData["is_24/7"]) {
      if (!formData.Start_Date) {
        errors.Start_Date = "Start Date is required for 24/7 mode";
      }
      if (!formData.End_Date) {
        errors.End_Date = "End Date is required for 24/7 mode";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const calculate24_7Days = () => {
    if (!formData.Start_Date || !formData.End_Date) return 0;

    try {
      const startDateTime = new Date(formData.Start_Date);
      const endDateTime = new Date(formData.End_Date);

      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        return 0;
      }

      const timeDiff = endDateTime.getTime() - startDateTime.getTime();

      const dayDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

      return Math.max(1, dayDiff);
    } catch (error) {
      console.error("Error calculating 24/7 days:", error);
      return 0;
    }
  };

  const calculate24_7Hours = () => {
    if (!formData.Start_Date || !formData.End_Date) return 0;

    try {
      const startDateTime = new Date(formData.Start_Date);
      const endDateTime = new Date(formData.End_Date);

      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        return 0;
      }

      const diffMs = endDateTime.getTime() - startDateTime.getTime();

      const hours = diffMs / (1000 * 60 * 60);

      return Math.max(0, hours);
    } catch (error) {
      console.error("Error calculating 24/7 hours:", error);
      return 0;
    }
  };
  const debugDateRange = (startDate, endDate) => {
    const range = generateDateRange(startDate, endDate);

    return range.length;
  };

  const getDateTimeParts = (dateTimeString) => {
    if (!dateTimeString) {
      return { date: "", time: "" };
    }
    const [datePart, timePart = ""] = dateTimeString.split("T");
    return {
      date: datePart,
      time: timePart.slice(0, 5),
    };
  };

  const convertHoursToHHMM = (decimalHours) => {
    if (!decimalHours && decimalHours !== 0) return "";
    const numHours = parseFloat(decimalHours);
    if (isNaN(numHours)) return "";
    const hours = Math.floor(numHours);
    const minutes = Math.round((numHours - hours) * 60);
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  };

  const convertHHMMToDecimal = (value) => {
    if (!value && value !== 0) return "";
    const normalized = String(value).trim();
    const parts = normalized.includes(":")
      ? normalized.split(":")
      : normalized.split(".");
    const hours = Number(parts[0]);
    const minutes = Number(parts[1] || 0);
    if (isNaN(hours) || isNaN(minutes)) return "";
    if (hours < 0 || minutes < 0) return "";
    if (minutes > 59) return "";
    if (hours > 24) return "";
    if (hours === 24 && minutes > 0) return "";
    const decimal = hours + minutes / 60;
    return parseFloat(decimal.toFixed(2));
  };

  const isValidHoursInput = (raw) => {
    if (raw === "") return true;
    const value = String(raw).replace(/\s/g, "").replace(".", ":");
    if (!/^\d{1,2}(:\d{0,2})?$/.test(value)) return false;
    const [hStr, mStr = ""] = value.split(":");
    const h = Number(hStr);
    if (isNaN(h) || h < 0 || h > 24) return false;
    if (mStr === "") return true;
    const m = Number(mStr);
    if (isNaN(m) || m < 0 || m > 59) return false;
    if (h === 24 && m > 0) return false;
    return true;
  };

  const performSubmitWithToken = async (token) => {
    let totalHours = 0;
    let totalDays = 0;

    if (formData["is_24/7"]) {
      totalHours = calculate24_7Hours();
      totalDays = calculate24_7Days();
    } else if (formData.is_per_day) {
      totalHours = parseFloat(calculateTotalHours());
      const enabledDays = dailySchedules.filter((schedule) => schedule.enabled);
      totalDays = enabledDays.length;
    } else {
      const dates = generateDateRange(formData.Start_Date, formData.End_Date);
      const hoursPerDay = getTimeDifferenceInHours(
        formData.Start_Time,
        formData.End_Time
      );
      totalHours = (dates.length * hoursPerDay).toFixed(2);
      totalDays = dates.length;
    }

    const mobileRegex = /^\+1-\d{3}-\d{3}-\d{4}$/;
    if (!mobileRegex.test(formData.Mobile)) {
      alert(
        "Please enter a valid US phone number in the format +1-XXX-XXX-XXXX."
      );
      return;
    }

    const rawMobile = formData.Mobile.replace(/^\+1-/, "").replace(/-/g, "");
    const finalMobile = `+1${rawMobile}`;

    setLoading(true);

    const enabledDays = dailySchedules.filter((schedule) => schedule.enabled);

    let payload;

    if (formData["is_24/7"]) {
      const { date: startDate, time: startTime } = getDateTimeParts(
        formData.Start_Date
      );
      const { date: endDate, time: endTime } = getDateTimeParts(
        formData.End_Date
      );

      payload = {
        data: [
          {
            Billing_State1: formData.State,
            City: formData.City,
            Company: formData.Company_Name,
            Country: formData.Country,
            Currency: "USD",
            Description: formData.Job_Description,
            Email: formData.Email,
            First_Name: formData.First_Name,
            Last_Name: formData.Last_Name,
            Location_Business_Name: formData.Location_Business_Name,
            Mobile: finalMobile,
            Number_of_Guards: String(formData.No_of_Guards),
            Service_City: formData.Service_City,
            Service_Loc_Business_Name: formData.Service_Loc_Business,
            Service_State2: formData.Service_State,
            Service_Street_1: formData.Service_Street,
            Service_Zip_Code: formData.Service_Zip_Code,
            Services_Needed_New: [formData.Security_Type],
            Street: formData.Street,
            Zip_Code: formData.Zip_Code,
            "is_24/7": true,
            is_per_day: false,
            Start_date: startDate,
            Start_time: startTime,
            End_date: endDate,
            End_time: endTime,
            total_days: totalDays,
            cf_turnstile_response: token,
          },
        ],
      };
    } else if (formData.is_per_day) {
      payload = {
        data: [
          {
            Billing_State1: formData.State,
            City: formData.City,
            Company: formData.Company_Name,
            Country: formData.Country,
            Currency: "USD",
            Description: formData.Job_Description,
            Email: formData.Email,
            First_Name: formData.First_Name,
            Last_Name: formData.Last_Name,
            Location_Business_Name: formData.Location_Business_Name,
            Mobile: finalMobile,
            Number_of_Guards: String(formData.No_of_Guards),
            Service_City: formData.Service_City,
            Service_Loc_Business_Name: formData.Service_Loc_Business,
            Service_State2: formData.Service_State,
            Service_Street_1: formData.Service_Street,
            Service_Zip_Code: formData.Service_Zip_Code,
            Services_Needed_New: [formData.Security_Type],
            Street: formData.Street,
            Zip_Code: formData.Zip_Code,
            "is_24/7": false,
            is_per_day: true,
            total_hours: parseFloat(totalHours.toFixed(2)),
            total_days: totalDays,
            Start_date: formData.Start_Date,
            End_date: formData.End_Date,
            days: enabledDays.map((day) => ({
              date: day.date,
              day: day.day,
              start_time: day.start_time,
              end_time: day.end_time,
              hours_per_day: formatHours(day.hours_per_day) || "0.00",
            })),
            cf_turnstile_response: token,
          },
        ],
      };
    } else {
      payload = {
        data: [
          {
            Billing_State1: formData.State,
            City: formData.City,
            Company: formData.Company_Name,
            Country: formData.Country,
            Currency: "USD",
            Description: formData.Job_Description,
            Email: formData.Email,
            First_Name: formData.First_Name,
            Last_Name: formData.Last_Name,
            Location_Business_Name: formData.Location_Business_Name,
            Mobile: finalMobile,
            Number_of_Guards: String(formData.No_of_Guards),
            Service_City: formData.Service_City,
            Service_Loc_Business_Name: formData.Service_Loc_Business,
            Service_State2: formData.Service_State,
            Service_Street_1: formData.Service_Street,
            Service_Zip_Code: formData.Service_Zip_Code,
            Services_Needed_New: [formData.Security_Type],
            Street: formData.Street,
            Zip_Code: formData.Zip_Code,
            "is_24/7": false,
            is_per_day: false,
            Start_date: formData.Start_Date,
            Start_time: formData.Start_Time,
            End_date: formData.End_Date,
            End_time: formData.End_Time,
            total_days: totalDays,
            total_hours: parseFloat(totalHours),
            cf_turnstile_response: token,
          },
        ],
      };
    }

    try {
      const response = await fetch(`${BaseURl}/quotation/lead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      switch (response.status) {
        case 200:
          setLoading(false);
          alert(data.message || "Lead submitted successfully!");
          setFormData(initialFormData);
          setDailySchedules([]);
          initializeLocation();
          setShowForm(false);
          // Clear Turnstile token
          setTurnstileToken("");
          break;
        case 400:
          setLoading(false);
          alert(data.message || "Bad request. Please check your input.");
          break;
        case 401:
          setLoading(false);
          alert(data.message || "Unauthorized. Please login again.");
          break;
        case 500:
          setLoading(false);
          alert(
            data.message || "Internal server error. Please try again later."
          );
          break;
        default:
          setLoading(false);
          alert(
            data.message || `Unexpected error (Status ${response.status}).`
          );
          break;
      }
    } catch (error) {
      setLoading(false);
      console.error("Network/Error:", error);
      alert(
        "Network error. Please check your internet connection and try again."
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = validateForm();
    if (!isValid) return;

    // Generate Turnstile token before submitting
    if (window.turnstile) {
      // Create a temporary container for Turnstile
      const container = document.createElement('div');
      container.id = 'turnstile-container';
      document.body.appendChild(container);

      // Render Turnstile and wait for token
      window.turnstile.render('#turnstile-container', {
        sitekey: '0x4AAAAAACD9ZNWdH_lJmkmW',
        callback: async (token) => {
          console.log("Turnstile token generated:", token);
          setTurnstileToken(token);

          // Submit the form with the token
          await performSubmitWithToken(token);

          // Clean up
          document.body.removeChild(container);
        },
        'error-callback': () => {
          alert('Security verification failed. Please try again.');
          document.body.removeChild(container);
        },
      });
    } else {
      alert('Security verification is not available. Please refresh the page.');
    }
  };

  const formatTotalHours = (decimalHours) => {
    if (!decimalHours && decimalHours !== 0) return "0 hrs";
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);
    if (hours === 0 && minutes > 0) return `${minutes} min`;
    if (hours > 0 && minutes === 0) return `${hours} hr${hours > 1 ? "s" : ""}`;
    return `${hours} hr${hours > 1 ? "s" : ""} ${minutes} min`;
  };

  const getTimeDifferenceInHours = (startTime, endTime) => {
    if (!startTime || !endTime) return 0;
    const start = new Date(`1970-01-01T${startTime}`);
    const end = new Date(`1970-01-01T${endTime}`);
    if (isNaN(start) || isNaN(end)) return 0;

    let diffMs = end - start;
    if (diffMs < 0) {
      diffMs += 24 * 60 * 60 * 1000;
    }
    return diffMs / (1000 * 60 * 60);
  };

  const getAvailabilityMessage = (formData) => {
    if (!formData.Start_Date || !formData.End_Date) return "";

    if (formData["is_24/7"]) {
      const startDateTime = new Date(formData.Start_Date);
      const endDateTime = new Date(formData.End_Date);

      const startDate = startDateTime.toLocaleDateString("en-GB", {
        timeZone: getUserTimezone(),
      });
      const startTime = startDateTime.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: getUserTimezone(),
      });
      const endDate = endDateTime.toLocaleDateString("en-GB", {
        timeZone: getUserTimezone(),
      });
      const endTime = endDateTime.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: getUserTimezone(),
      });

      const totalHours = calculate24_7Hours();
      const totalDays = calculate24_7Days();

      return `Guard will be available 24/7 from ${startDate} ${startTime} to ${endDate} ${endTime} (${totalHours.toFixed(
        2
      )} hours, ${totalDays} days)`;
    } else if (formData.is_per_day) {
      const enabledDays = dailySchedules.filter((schedule) => schedule.enabled);
      const startDate = new Date(formData.Start_Date).toLocaleDateString(
        "en-GB"
      );
      const endDate = new Date(formData.End_Date).toLocaleDateString("en-GB");

      const totalHours = enabledDays.reduce((total, schedule) => {
        return total + parseFloat(schedule.hours_per_day || 0);
      }, 0);

      return `Guard will be available for ${enabledDays.length
        } days (${formatTotalHours(totalHours)})`;
    } else {
      const startDate = new Date(formData.Start_Date).toLocaleDateString(
        "en-GB"
      );
      const endDate = new Date(formData.End_Date).toLocaleDateString("en-GB");
      const startTime = formData.Start_Time;
      const endTime = formData.End_Time;

      return `Guard will be available from ${startDate} to ${endDate} daily from ${startTime} to ${endTime}`;
    }
  };


  return (
    <>
      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}
      <div className="bg-light min-vh-100 py-4">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-xl-11 col-xxl-10">
              <form
                className="bg-white rounded-4 shadow p-4 p-md-5 basic-quote-form"
                style={{ maxWidth: "1200px", margin: "0 auto" }}
                onSubmit={handleSubmit}
              >
                <header className="text-center mb-3">
                  <img
                    src={logo}
                    alt="Fast Guard Service"
                    className="img-fluid"
                    style={{ maxWidth: "210px", marginTop: "-6px" }}
                  />
                  <p className="text-uppercase fw-bold mt-2 mb-0 px-4 py-2 rounded-pill text-success fs-3 d-inline-block position-relative" style={{ top: "-8px", fontFamily: "'normal', 'serif', sans-serif" }}>


                    INSTANT QUOTE
                  </p>
                </header>

                <div className="card border border-danger-subtle shadow-sm p-4 mb-4">
                  <div className="row g-4">
                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Company Name<span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="Company_Name"
                        value={formData.Company_Name}
                        onChange={handleInputChange}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        First Name<span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="First_Name"
                        value={formData.First_Name}
                        onChange={handleInputChange}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Last Name<span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="Last_Name"
                        value={formData.Last_Name}
                        onChange={handleInputChange}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Best Number To Contact You?
                        <span className="text-danger">*</span>
                      </label>
                      <input
                        type="tel"
                        name="Mobile"
                        value={formData.Mobile}
                        className="form-control"
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, "");
                          if (value.startsWith("1")) value = value.slice(1);
                          if (value.length > 10) value = value.slice(0, 10);

                          let formatted = "";
                          if (value.length > 6) {
                            formatted = `${value.slice(0, 3)}-${value.slice(
                              3,
                              6
                            )}-${value.slice(6)}`;
                          } else if (value.length > 3) {
                            formatted = `${value.slice(0, 3)}-${value.slice(3)}`;
                          } else {
                            formatted = value;
                          }

                          setFormData((prev) => ({
                            ...prev,
                            Mobile: `+1-${formatted}`,
                          }));
                        }}
                        placeholder="+1-XXX-XXX-XXXX"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Email<span className="text-danger">*</span>
                      </label>
                      <input
                        type="email"
                        name="Email"
                        value={formData.Email}
                        onChange={handleInputChange}
                        className="form-control"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Type Of Security Needed?
                        <span className="text-danger">*</span>
                      </label>
                      <select
                        name="Security_Type"
                        value={formData.Security_Type}
                        onChange={handleInputChange}
                        className="form-select"
                        required
                      >
                        {securityTypes.map((option, index) => (
                          <option
                            key={index}
                            value={option.value}
                            disabled={option.value === ""}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        How many Guards do you want?
                        <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        name="No_of_Guards"
                        value={formData.No_of_Guards}
                        className="form-control"
                        onChange={(e) => {
                          const value = e.target.value;

                          if (/^\d*$/.test(value)) {
                            setFormData((prev) => ({
                              ...prev,
                              No_of_Guards: value,
                            }));
                          }
                        }}
                        onKeyDown={(e) => {
                          if (["e", "E", "+", "-", "."].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        required
                        min="1"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        What Is The Job Description That You Would Like The Guard
                        To Perform?
                        <span className="text-danger">*</span>
                      </label>
                      <textarea
                        name="Job_Description"
                        value={formData.Job_Description}
                        onChange={handleInputChange}
                        className="form-control"
                        rows="4"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="card border border-danger-subtle shadow-sm p-4 mb-4">
                  <h6 className="fw-bold mb-3">Guard Needed For?</h6>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="availability"
                          id="availability247"
                          checked={formData["is_24/7"]}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              "is_24/7": true,
                              is_per_day: false,
                            })
                          }
                        />
                        <label
                          className="form-check-label ms-2"
                          htmlFor="availability247"
                        >
                          24/7
                        </label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="availability"
                          id="availabilityPerDay"
                          checked={formData["is_per_day"]}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              "is_24/7": false,
                              is_per_day: true,
                            })
                          }
                        />
                        <label
                          className="form-check-label ms-2"
                          htmlFor="availabilityPerDay"
                        >
                          Per Day
                        </label>
                      </div>
                    </div>
                  </div>

                  {formData["is_24/7"] && (
                    <>
                      <div className="row g-4 mt-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">
                            Start Date & Time<span className="text-danger">*</span>
                          </label>
                          <input
                            type="datetime-local"
                            name="Start_Date"
                            value={formData.Start_Date}
                            min={new Date().toISOString().slice(0, 1)}
                            onChange={handleInputChange}
                            className="form-control"
                            required
                          />
                          {formErrors.Start_Date && (
                            <div className="text-danger small mt-1">
                              {formErrors.Start_Date}
                            </div>
                          )}
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">
                            End Date & Time<span className="text-danger">*</span>
                          </label>
                          <input
                            type="datetime-local"
                            name="End_Date"
                            value={formData.End_Date}
                            onChange={handleInputChange}
                            min={
                              formData.Start_Date ||
                              new Date().toISOString().slice(0, 16)
                            }
                            className="form-control"
                            required
                          />
                          {formErrors.End_Date && (
                            <div className="text-danger small mt-1">
                              {formErrors.End_Date}
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="alert mt-3 mb-0 py-2 px-3" style={{ backgroundColor: "#e7f7ed", color: "#1f5133" }}>
                        <strong>Note:</strong> {getAvailabilityMessage(formData)}
                      </p>
                    </>
                  )}

                  {formData?.is_per_day && (
                    <>
                      <div className="row g-4 mt-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">
                            Start Date<span className="text-danger">*</span>
                          </label>
                          <input
                            type="date"
                            name="Start_Date"
                            value={formData.Start_Date}
                            min={getLocalDateString()}
                            onChange={handleInputChange}
                            className="form-control"
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">
                            End Date<span className="text-danger">*</span>
                          </label>
                          <input
                            type="date"
                            name="End_Date"
                            value={formData.End_Date}
                            min={formData.Start_Date || getLocalDateString()}
                            onChange={handleInputChange}
                            className="form-control"
                            required
                          />
                        </div>
                      </div>

                      {formData.Start_Date && formData.End_Date && (
                        <div className="mt-4">
                          {(() => {
                            const weeks = groupSchedulesByWeek(dailySchedules);
                            const weekKeys = Object.keys(weeks).sort();

                            return weekKeys.map((weekKey, weekIndex) => {
                              const week = weeks[weekKey];

                              return (
                                <div key={weekKey} className="mb-3">
                                  <div className="d-flex justify-content-between align-items-center copy-prev-week">
                                    {weekIndex > 0 && (
                                      <div className="form-check">
                                        <input
                                          className="form-check-input"
                                          type="checkbox"
                                          id={`copyWeek-${weekKey}`}
                                          checked={copiedWeeks[weekKey] || false}
                                          onChange={(e) =>
                                            handleCopyWeekToggle(
                                              e.target.checked,
                                              weekKey
                                            )
                                          }
                                        />
                                        <label
                                          className="form-check-label ms-2"
                                          htmlFor={`copyWeek-${weekKey}`}
                                          style={{ cursor: "pointer" }}
                                        >
                                          Same time as previous week
                                        </label>
                                      </div>
                                    )}
                                  </div>
                                  {weekIndex === 0 && (
                                    <div className="d-none d-md-flex fw-bold border-bottom pb-2 mb-2 text-center">
                                      <div className="col-md-3 text-start">
                                        Date
                                      </div>
                                      <div className="col-md-3">Hours per Day</div>
                                      <div className="col-md-3">Start Time</div>
                                      <div className="col-md-3">End Time</div>
                                    </div>
                                  )}

                                  {week.schedules.map((schedule) => {
                                    const globalIndex = dailySchedules.findIndex(
                                      (s) => s.date === schedule.date
                                    );

                                    return (
                                      <div
                                        key={schedule.date}
                                        className="border rounded p-2 mb-3 bg-white schedule-row"
                                      >
                                        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between">
                                          <div className="col-md-3 d-flex align-items-center mb-2 mb-md-0">
                                            <input
                                              type="checkbox"
                                              className="form-check-input me-2"
                                              checked={schedule.enabled}
                                              onChange={() =>
                                                toggleDayEnabled(globalIndex)
                                              }
                                            />
                                            <label className="fw-semibold mb-0">
                                              {(() => {
                                                const [year, month, day] =
                                                  schedule.date
                                                    .split("-")
                                                    .map(Number);
                                                const localDate = new Date(
                                                  year,
                                                  month - 1,
                                                  day
                                                );
                                                return localDate.toLocaleDateString(
                                                  "en-US",
                                                  {
                                                    weekday: "short",
                                                    month: "short",
                                                    day: "numeric",
                                                    timeZone: getUserTimezone(),
                                                  }
                                                );
                                              })()}
                                            </label>
                                          </div>

                                          {schedule.enabled && (
                                            <div className="row w-100">
                                              <div className="col-12 col-md-4 mb-2 mb-md-0">
                                                <div className="d-md-none fw-semibold small mb-1">
                                                  Hours per Day
                                                </div>
                                                <input
                                                  type="text"
                                                  className="form-control"
                                                  value={
                                                    schedule.hours_input ??
                                                    convertHoursToHHMM(
                                                      schedule.hours_per_day
                                                    )
                                                  }
                                                  onChange={(e) => {
                                                    const value = e.target.value
                                                      .replace(/\s/g, "")
                                                      .replace(".", ":");
                                                    if (
                                                      isValidHoursInput(value)
                                                    ) {
                                                      handleHoursInputChange(
                                                        globalIndex,
                                                        value
                                                      );
                                                    }
                                                  }}
                                                  onBlur={() =>
                                                    handleHoursInputBlur(
                                                      globalIndex
                                                    )
                                                  }
                                                  placeholder="e.g., 8:00"
                                                />
                                                {formErrors[
                                                  `hours_${globalIndex}`
                                                ] && (
                                                    <div className="text-danger small">
                                                      {
                                                        formErrors[
                                                        `hours_${globalIndex}`
                                                        ]
                                                      }
                                                    </div>
                                                  )}
                                              </div>

                                              <div className="col-12 col-md-4 mb-2 mb-md-0">
                                                <div className="d-md-none fw-semibold small mb-1">
                                                  Start Time
                                                </div>
                                                <input
                                                  type="time"
                                                  className="form-control"
                                                  value={schedule.start_time}
                                                  onChange={(e) =>
                                                    handleDailyScheduleChange(
                                                      globalIndex,
                                                      "start_time",
                                                      e.target.value
                                                    )
                                                  }
                                                />
                                                {formErrors[
                                                  `start_time_${globalIndex}`
                                                ] && (
                                                    <div className="text-danger small">
                                                      {
                                                        formErrors[
                                                        `start_time_${globalIndex}`
                                                        ]
                                                      }
                                                    </div>
                                                  )}
                                              </div>

                                              <div className="col-12 col-md-4 mb-2 mb-md-0">
                                                <div className="d-md-none fw-semibold small mb-1">
                                                  End Time
                                                </div>
                                                <input
                                                  type="time"
                                                  className="form-control"
                                                  value={schedule.end_time}
                                                  onChange={(e) =>
                                                    handleDailyScheduleChange(
                                                      globalIndex,
                                                      "end_time",
                                                      e.target.value
                                                    )
                                                  }
                                                />
                                                {formErrors[
                                                  `end_time_${globalIndex}`
                                                ] && (
                                                    <div className="text-danger small">
                                                      {
                                                        formErrors[
                                                        `end_time_${globalIndex}`
                                                        ]
                                                      }
                                                    </div>
                                                  )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              );
                            });
                          })()}

                          {formErrors.dailySchedules && (
                            <div className="text-danger mb-3">
                              {formErrors.dailySchedules}
                            </div>
                          )}
                        </div>
                      )}
                      <p className="alert mt-3 mb-0 py-2 px-3" style={{ backgroundColor: "#e7f7ed", color: "#1f5133" }}>
                        <strong>Note:</strong> {getAvailabilityMessage(formData)}
                      </p>
                    </>
                  )}
                </div>

                <div className="card border border-danger-subtle shadow-sm p-4 mb-4">
                  <div className="row g-4">
                    <div className="col-12 col-lg-6">
                      <h6 className="fw-bold mb-3">Billing Address</h6>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Company/Business Name
                          <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Location_Business_Name"
                          value={formData.Location_Business_Name}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Street<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Street"
                          value={formData.Street}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Country<span className="text-danger">*</span>
                        </label>
                        <select
                          name="Country"
                          value={
                            countries.find((c) => c.name === formData.Country)
                              ?.isoCode || ""
                          }
                          onChange={handleCountryChange}
                          className="form-select"
                          required
                          disabled
                        >
                          <option value="">Select Country</option>
                          {countries.map((country) => (
                            <option key={country.isoCode} value={country.isoCode}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          State<span className="text-danger">*</span>
                        </label>
                        <select
                          name="State"
                          value={formData.State}
                          onChange={handleStateChange}
                          className="form-select"
                          required
                        >
                          {StateList.map((state) => (
                            <option key={state.value} value={state.value}>
                              {state.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          City<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="City"
                          value={formData.City}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="mb-0">
                        <label className="form-label fw-semibold">
                          Zip Code<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Zip_Code"
                          value={formData.Zip_Code}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>
                    </div>

                    <div className="col-12 col-lg-6">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <h6 className="fw-bold mb-0">Service Address</h6>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            checked={sameAsBilling}
                            onChange={handleSameAsBillingChange}
                            className="form-check-input"
                            id="sameAsBilling"
                          />
                          <label
                            className="form-check-label ms-2"
                            htmlFor="sameAsBilling"
                          >
                            Same as Billing
                          </label>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Company/Business Name
                          <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Service_Loc_Business"
                          value={formData.Service_Loc_Business}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Street<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Service_Street"
                          value={formData.Service_Street}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">Country</label>
                        <select
                          name="Service_Country"
                          value="US"
                          className="form-select"
                          disabled
                        >
                          <option value="US">United States</option>
                        </select>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Service State<span className="text-danger">*</span>
                        </label>
                        <select
                          name="Service_State"
                          value={formData.Service_State}
                          onChange={handleServiceStateChange}
                          className="form-select"
                          required
                        >
                          {StateList.map((state) => (
                            <option key={state.value} value={state.value}>
                              {state.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          City<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Service_City"
                          value={formData.Service_City}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>

                      <div className="mb-0">
                        <label className="form-label fw-semibold">
                          Zip Code<span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="Service_Zip_Code"
                          value={formData.Service_Zip_Code}
                          onChange={handleInputChange}
                          className="form-control"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-muted fst-italic">
                  Note: Fields marked with <span className="text-danger">*</span>{" "}
                  are required
                </p>

                <div className="d-flex justify-content-center">
                  <button
                    type="submit"
                    className="btn btn-success px-5"
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
