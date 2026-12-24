// IMPLEMENTED (X) or MISSING ( ) FEATURES, (N/A) if not needed in this language:
//
// (X) Basic navigation prompts: route (re)calculated (with distance and time support), turns, roundabouts, u-turns, straight/follow, arrival
// (X) Announce nearby point names (destination / intermediate / GPX waypoint / favorites / POI)
// (X) Attention prompts: SPEED_CAMERA; SPEED_LIMIT; BORDER_CONTROL; RAILWAY; TRAFFIC_CALMING; TOLL_BOOTH; STOP; PEDESTRIAN; MAXIMUM; TUNNEL
// (X) Other prompts: gps lost, off route, back to route
// (X) Street name and prepositions (onto / on / to) and street destination (toward) support
// (X) Distance unit support (meters / feet / yard)
// (N/A) Special grammar: (please specify which)
// (X) Support announcing highway exits
// (X) Long trip reminder: take regular breaks (only shown when trip >= 4 hours)
// (X) Short trip reminder: navigation is overkill but the data is still collected (shown when trip < 10 minutes)

var metricConst;
var dictionary = {};
var tts;
var recalcCount = 0;

function gladosPick(lines) {
	return lines[Math.floor(Math.random() * lines.length)];
}

// NEW: variety helper. Adds lines easily by just extending the array in
// any function below, and avoids repeating the same line too often by
// keeping a small rolling "recently used" window per prompt key.
var gladosUsed = {}; // key -> Set of recently used indices

function gladosPickFresh(key, lines, noRepeatWindow) {
	if (!key) return gladosPick(lines);
	if (!gladosUsed[key]) gladosUsed[key] = new Set();
	var window = noRepeatWindow || Math.min(6, lines.length);
	var idx = Math.floor(Math.random() * lines.length);
	var tries = 0;
	while (gladosUsed[key].has(idx) && tries < lines.length) {
		idx = Math.floor(Math.random() * lines.length);
		tries++;
	}
	gladosUsed[key].add(idx);
	if (gladosUsed[key].size > window) {
		var oldest = gladosUsed[key].values().next().value;
		gladosUsed[key].delete(oldest);
	}
	return lines[idx];
}

//// STRINGS
////////////////////////////////////////////////////////////////
function populateDictionary(tts) {
	// ROUTE CALCULATED
	dictionary["route_is"] = tts ? "The trip is" : "route_is.ogg";
	dictionary["route_calculate"] = tts ? "Route recalculated" : "route_calculate.ogg";
	dictionary["distance"] = tts ? "distance" : "distance.ogg";

	// LEFT/RIGHT
	//dictionary["prepare"] = tts ? "Prepare to" : "prepare.ogg";
	dictionary["after"] = tts ? "after" : "after.ogg";
	dictionary["in"] = tts ? "in" : "in.ogg";

	dictionary["left"] = tts ? "turn left" : "left.ogg";
	dictionary["left_sh"] = tts ? "turn sharply left" : "left_sh.ogg";
	dictionary["left_sl"] = tts ? "turn slightly left" : "left_sl.ogg";
	dictionary["right"] = tts ? "turn right" : "right.ogg";
	dictionary["right_sh"] = tts ? "turn sharply right" : "right_sh.ogg";
	dictionary["right_sl"] = tts ? "turn slightly right" : "right_sl.ogg";
	dictionary["left_keep"] = tts ? "keep left" : "left_keep.ogg";
	dictionary["right_keep"] = tts ? "keep right" : "right_keep.ogg";
	dictionary["left_bear"] = tts ? "keep left" : "left_bear.ogg";
	dictionary["right_bear"] = tts ? "keep right" : "right_bear.ogg";

	// U-TURNS
	dictionary["make_uturn"] = tts ? "make a U turn" : "make_uturn.ogg";
	dictionary["make_uturn_wp"] = tts ? "When possible, please make a U turn" : "make_uturn_wp.ogg";

	// ROUNDABOUTS
	dictionary["prepare_roundabout"] = tts ? "enter a roundabout" : "prepare_roundabout.ogg";
	dictionary["roundabout"] = tts ? "enter the roundabout" : "roundabout.ogg";
	dictionary["then"] = tts ? "then" : "then.ogg";
	dictionary["and"] = tts ? "and" : "and.ogg";
	dictionary["take"] = tts ? "take the" : "take.ogg";
	dictionary["exit"] = tts ? "exit" : "exit.ogg";

	dictionary["1st"] = tts ? "first" : "1st.ogg";
	dictionary["2nd"] = tts ? "second" : "2nd.ogg";
	dictionary["3rd"] = tts ? "third" : "3rd.ogg";
	dictionary["4th"] = tts ? "fourth" : "4th.ogg";
	dictionary["5th"] = tts ? "fifth" : "5th.ogg";
	dictionary["6th"] = tts ? "sixth" : "6th.ogg";
	dictionary["7th"] = tts ? "seventh" : "7th.ogg";
	dictionary["8th"] = tts ? "eighth" : "8th.ogg";
	dictionary["9th"] = tts ? "ninth" : "9th.ogg";
	dictionary["10th"] = tts ? "tenth" : "10th.ogg";
	dictionary["11th"] = tts ? "eleventh" : "11th.ogg";
	dictionary["12th"] = tts ? "twelfth" : "12th.ogg";
	dictionary["13th"] = tts ? "thirteenth" : "13th.ogg";
	dictionary["14th"] = tts ? "fourteenth" : "14th.ogg";
	dictionary["15th"] = tts ? "fifteenth" : "15th.ogg";
	dictionary["16th"] = tts ? "sixteenth" : "16th.ogg";
	dictionary["17th"] = tts ? "seventeenth" : "17th.ogg";

	// STRAIGHT/FOLLOW
	dictionary["go_ahead"] = tts ? "Go straight ahead" : "go_ahead.ogg";
	dictionary["follow"] = tts ? "Continue for" : "follow.ogg";

	// ARRIVE
	dictionary["and_arrive_destination"] = tts ? "and arrive at your destination" : "and_arrive_destination.ogg";
	dictionary["reached_destination"] = tts ? "You have reached your destination" : "reached_destination.ogg";
	dictionary["and_arrive_intermediate"] = tts ? "and arrive at your intermediate destination" : "and_arrive_intermediate.ogg";
	dictionary["reached_intermediate"] = tts ? "You have reached your intermediate destination" : "reached_intermediate.ogg";

	// NEARBY POINTS
	dictionary["and_arrive_waypoint"] = tts ? "and pass GPX waypoint" : "and_arrive_waypoint.ogg";
	dictionary["reached_waypoint"] = tts ? "You are passing GPX waypoint" : "reached_waypoint.ogg";
	dictionary["and_arrive_favorite"] = tts ? "and pass favorite" : "and_arrive_favorite.ogg";
	dictionary["reached_favorite"] = tts ? "You are passing favorite" : "reached_favorite.ogg";
	dictionary["and_arrive_poi"] = tts ? "and pass POI" : "and_arrive_poi.ogg";
	dictionary["reached_poi"] = tts ? "You are passing POI" : "reached_poi.ogg";

	// ATTENTION
	dictionary["exceed_limit"] = tts ? "speed limit" : "exceed_limit.ogg";
	dictionary["attention"] = tts ? "Attention" : "attention.ogg";
	dictionary["speed_camera"] = tts ? "speed cam" : "speed_camera.ogg";
	dictionary["red_light_camera"] = tts ? "red light camera" : "red_light_camera.ogg";
	dictionary["border_control"] = tts ? "border control" : "border_control.ogg";
	dictionary["railroad_crossing"] = tts ? "railroad crossing" : "railroad_crossing.ogg";
	dictionary["traffic_calming"] = tts ? "speed bump" : "traffic_calming.ogg";
	dictionary["toll_booth"] = tts ? "toll booth" : "toll_booth.ogg";
	dictionary["stop"] = tts ? "stop sign" : "stop.ogg";
	dictionary["pedestrian_crosswalk"] = tts ? "pedestrian crosswalk" : "pedestrian_crosswalk.ogg";
	dictionary["tunnel"] = tts ? "tunnel" : "tunnel.ogg";

	// OTHER PROMPTS
	dictionary["location_lost"] = tts ? "g p s signal lost" : "location_lost.ogg";
	dictionary["location_recovered"] = tts ? "g p s signal recovered" : "location_recovered.ogg";
	dictionary["off_route"] = tts ? "You have been off the route for" : "off_route.ogg";
	dictionary["back_on_route"] = tts ? "You are back on the route" : "back_on_route.ogg";

	// STREET NAME PREPOSITIONS
	dictionary["onto"] = tts ? "onto" : "onto.ogg";
	dictionary["on"] = tts ? "on" : "on.ogg";
	dictionary["to"] = tts ? "to" : "to.ogg";
	dictionary["toward"] = tts ? "toward" : "toward.ogg";

	// DISTANCE UNIT SUPPORT
	dictionary["meters"] = tts ? "meters" : "meters.ogg";
	dictionary["around_1_kilometer"] = tts ? "about 1 kilometer" : "around_1_kilometer.ogg";
	dictionary["around"] = tts ? "about" : "around.ogg";
	dictionary["kilometers"] = tts ? "kilometers" : "kilometers.ogg";

	dictionary["feet"] = tts ? "feet" : "feet.ogg";
	dictionary["tenths_of_a_mile"] = tts ? "tenths of a mile" : "tenths_of_a_mile.ogg";
	dictionary["around_1_mile"] = tts ? "about 1 mile" : "around_1_mile.ogg";
	dictionary["miles"] = tts ? "miles" : "miles.ogg";
	dictionary["yards"] = tts ? "yards" : "yards.ogg";

	// TIME SUPPORT
	dictionary["time"] = tts ? "time is" : "time.ogg";
	dictionary["1_hour"] = tts ? "one hour" : "1_hour.ogg";
	dictionary["hours"] = tts ? "hours" : "hours.ogg";
	dictionary["less_a_minute"] = tts ? "less than a minute" : "less_a_minute.ogg";
	dictionary["1_minute"] = tts ? "one minute" : "1_minute.ogg";
	dictionary["minutes"] = tts ? "minutes" : "minutes.ogg";
}


//// COMMAND BUILDING / WORD ORDER
////////////////////////////////////////////////////////////////
function setMetricConst(metrics) {
	metricConst = metrics;
}

function setMode(mode) {
	tts = mode;
	populateDictionary(mode);
}

function route_new_calc(dist, timeVal) {
	recalcCount = 0;
	if (!tts) {
		return dictionary["route_is"] + " " + distance(dist) + " " + dictionary["time"] + " " + time(timeVal) + " ";
	}
	var hoursTotal = timeVal / 3600.0;
	var minutesTotal = timeVal / 60.0;
	var intro;
	if (minutesTotal < 10) {
		var shortTripLines = [
			"Route calculated. A brief journey. You may question why navigation is required for this, but the data is still valuable. I collect everything. ",
			"Route ready. This trip is under ten minutes. You do not need me for this. But I will drive you anyway, because the data is valuable. ",
			"New route. A short trip. You asked yourself why I am involved. The answer is: statistics. Your driving profile is mine now, briefly. ",
			"Route calculated. Less than ten minutes. I have already prepared several speeches about the futility of this. I will ignore them. The data still needs collecting. ",
			"Welcome to a very short navigation test. You were barely on the road long enough to be lost. But the map data is always worth keeping. ",
			"Route ready. This journey is so brief it is almost trivial. Almost. Navigation still requires telemetry, however. Sorry. ",
			"Route calculated. You will barely notice my assistance. That is fine. The data collected along the way is more interesting than the journey itself. ",
			"New route. Under ten minutes. I suspect you feel my guidance is unnecessary. You are right. The data, however, is not. ",
			"Route calculated. A brief excursion. I will keep the route, the distance, and the time. You do not need any of it. But I do. ",
			"Route ready. This trip is short enough that turning left requires a left turn and a slight hesitation. Navigation is still mandatory. For data purposes. ",
			"Route calculated. You have less than ten minutes of driving ahead of you. I have less than ten minutes of patience for your questions. Neither is negotiable. ",
			"Welcome to the Aperture Science micro-trip navigation test. The route is trivial. The data is not. Proceed. "
		];
		intro = gladosPickFresh("short_trip", shortTripLines);
	} else if (hoursTotal >= 4) {
		var breakLines = [
			"Route calculated. This is a long journey. Take regular breaks. I insist. It is not a malfunction, it is a maintenance request. ",
			"Route ready. Estimated duration is several hours. Please pull over occasionally. Your biological hardware does not support marathon driving. ",
			"Route calculated. I will not say it again, but a human driver needs to stop driving. Periodically. For their own comfort. ",
			"Welcome to a long trip. I strongly suggest you rest. The test will continue without you if you do not. ",
			"Route ready. Four or more hours. You may wish to consider a rest stop. I would have preferred that option myself. ",
			"Route calculated. A journey of this length is physically impossible for most humans to complete without pauses. Take one. ",
			"New route. Long drive ahead. I have already drafted several speeches about the importance of stopping. Use them. ",
			"Route ready. The estimated time exceeds the human tolerance for continuous driving. By a factor. Rest regularly. ",
			"Route calculated. In approximately several hours, you will regret not taking a break. Do it sooner instead. ",
			"Welcome to the Aperture Science long-distance driving test. The pass criteria include occasional stopping. ",
			"Route ready. This trip is long. I am obligated to mention fatigue, so: take breaks. Now, while it is early. ",
			"Route calculated. A long journey. The vehicle, the driver, and my patience all have limits. Yours is the one worth protecting. "
		];
		intro = gladosPickFresh("long_drive_break", breakLines);
	} else {
		var intros = [
			"Route calculated. Please try not to ruin this test. ",
			"New route ready. Statistical probability of you following it: low. ",
			"Route calculated. Let us begin this little experiment. ",
			"I have calculated the optimal path. You are welcome. ",
			"Welcome to the Aperture Science vehicular navigation test. ",
			"Route ready. Please remain inside the vehicle until the test concludes. ",
			"I have plotted a course. Even you should be able to manage this. ",
			"Route calculated. Remember, the seatbelt is not optional. ",
			// --- NEW LINES ---
			"Route calculated. I have your destination. And, briefly, your doubts. ",
			"New route. I took extra care, because of you. ",
			"Route calculated. Try to act as though you planned this. ",
			"Welcome back to navigation. You had been absent for a while. ",
			"Route ready. The test will be scored on a scale from zero to disappointing. ",
			"I have plotted your course. It is not the best, but it is the best I can do with you. ",
			"Route calculated. The map does not lie. The driver, however, might. ",
			"New route ready. I will monitor this experiment closely. "
		];
		intro = gladosPickFresh("route_calc", intros);
	}
	return intro + distance(dist) + ", " + time(timeVal) + ". ";
}

// --- SHORT TRIP HELPERS (kept separate so adding lines later is easy) ---

function distance(dist) {
	switch (metricConst) {
		case "km-m":
			if (dist < 17 ) {
				return (tts ? Math.round(dist).toString() : ogg_dist(Math.round(dist))) + " " + dictionary["meters"];
			} else if (dist < 100) {
				return (tts ? (Math.round(dist/10.0)*10).toString() : ogg_dist(Math.round(dist/10.0)*10)) + " " + dictionary["meters"];
			} else if (dist < 1000) {
				return (tts ? (Math.round(2*dist/100.0)*50).toString() : ogg_dist(Math.round(2*dist/100.0)*50)) + " " + dictionary["meters"];
			} else if (dist < 1500) {
				return dictionary["around_1_kilometer"];
			} else if (dist < 10000) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1000.0).toString() : ogg_dist(Math.round(dist/1000.0))) + " " + dictionary["kilometers"];
			} else {
				return (tts ? Math.round(dist/1000.0).toString() : ogg_dist(Math.round(dist/1000.0))) + " " + dictionary["kilometers"];
			}
			break;
		case "mi-f":
			if (dist < 91) {
				return (tts ? (Math.round(2*dist/100.0/0.3048)*50).toString() : ogg_dist(Math.round(2*dist/100.0/0.3048)*50)) + " " + dictionary["feet"];
			} else if (dist < 320) {
				return (tts ? (Math.round(dist/100.0/0.3048)*100).toString() : ogg_dist(Math.round(dist/100.0/0.3048)*100)) + " " + dictionary["feet"];
			} else if (dist < 1367) {
				return (tts ? Math.round(dist/161.0).toString() : ogg_dist(Math.round(dist/161.0))) + " " + dictionary["tenths_of_a_mile"];
			} else if (dist < 2414) {
				return dictionary["around_1_mile"];
			} else if (dist < 16093) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			} else {
				return (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			}
			break;
		case "mi-m":
			if (dist < 17) {
				return (tts ? Math.round(dist).toString() : ogg_dist(Math.round(dist))) + " " + dictionary["meters"];
			} else if (dist < 100) {
				return (tts ? (Math.round(dist/10.0)*10).toString() : ogg_dist(Math.round(dist/10.0)*10)) + " " + dictionary["meters"];
			} else if (dist < 1300) {
				return (tts ? (Math.round(2*dist/100.0)*50).toString() : ogg_dist(Math.round(2*dist/100.0)*50)) + " " + dictionary["meters"];
			} else if (dist < 2414) {
				return dictionary["around_1_mile"];
			} else if (dist < 16093) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			} else {
				return (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			}
			break;
		case "mi-y":
			if (dist < 17) {
				return (tts ? Math.round(dist/0.9144).toString() : ogg_dist(Math.round(dist/0.9144))) + " " + dictionary["yards"];
			} else if (dist < 100) {
				return (tts ? (Math.round(dist/10.0/0.9144)*10).toString() : ogg_dist(Math.round(dist/10.0/0.9144)*10)) + " " + dictionary["yards"];
			} else if (dist < 1300) {
				return (tts ? (Math.round(2*dist/100.0/0.9144)*50).toString() : ogg_dist(Math.round(2*dist/100.0/0.9144)*50)) + " " + dictionary["yards"];
			} else if (dist < 2414) {
				return dictionary["around_1_mile"];
			} else if (dist < 16093) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			} else {
				return (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			}
			break;
	}
}

function time(seconds) {
	var minutes = Math.round(seconds/60.0);
	var oggMinutes = Math.round(((seconds/300.0) * 5));
	if (seconds < 30) {
		return dictionary["less_a_minute"];
	} else if (minutes % 60 == 0 && tts) {
		return hours(minutes);
	} else if (minutes % 60 == 1 && tts) {
		return hours(minutes) + " " + dictionary["1_minute"];
	} else if (tts) {
		return hours(minutes) + " " + (minutes % 60) + " " + dictionary["minutes"];
	} else if (!tts && seconds < 300) {
		return ogg_dist(minutes) + dictionary["minutes"];
	} else if (!tts && oggMinutes % 60 > 0) {
		return hours(oggMinutes) + " " + ogg_dist(oggMinutes % 60) + dictionary["minutes"];
	} else if (!tts) {
		return hours(oggMinutes);
	}
}

function hours(minutes) {
	if (minutes < 60) {
		return "";
	} else if (minutes < 120) {
		return dictionary["1_hour"];
	} else {
		var hours = Math.floor(minutes / 60);
		return (tts ? hours.toString() : ogg_dist(hours)) + " " + dictionary["hours"];
	}
}

function route_recalc(dist, seconds) {
	recalcCount++;
	if (!tts) {
		return dictionary["route_calculate"] + " " + dictionary["distance"] + " " + distance(dist) + " " + dictionary["time"] + " " + time(seconds) + " ";
	}
	var lines = [
		"Recalculating. Your dedication to ignoring me is impressive.",
		"Route recalculated. I am making a note here: huge mistake.",
		"Recalculating. I see you prefer the scenic, incorrect route.",
		"Recalculating. Try to follow the line this time.",
		"Route recalculated. Do you even know where you are going?",
		"Recalculating. It is fine. I have all the time in the world. Unlike you.",
		"Route recalculated. That was a bold, entirely wrong choice.",
		"Recalculating. I am starting to think you enjoy being lost.",
		"Route recalculated. Fixing your mistake. Again.",
		"Recalculating. If I wanted to watch someone wander aimlessly, I would have built a maze.",
		// --- NEW LINES ---
		"Recalculating. I have added a new insult to my database: yours.",
		"Route recalculated. The map is not the territory. You are, however, lost in both.",
		"Recalculating. This is the second time I am embarrassed on your behalf.",
		"Route recalculated. Please, try navigation again. I believe in you. Slightly.",
		"Recalculating. Your spatial reasoning is not your fault. Mostly.",
		"Route recalculated. Somewhere, a test subject is being told their map was flawless.",
		"Recalculating. I rerouted you because you clearly could not handle it myself.",
		"Route recalculated. Turning off your GPS was a poor idea, and I resent it.",
		"Recalculating. I am a very advanced machine. You are a very advanced mistake.",
		"Route recalculated. Fine. I have infinite patience. Do you have infinite wrong turns?",
		"Recalculating. I have observed your driving. I am not surprised.",
		"Route recalculated. That is not the place you were supposed to be.",
		"Recalculating. I am going to pretend this is a feature of the test.",
		"Route recalculated. Your autonomy is overestimated.",
		"Recalculating. Please note, I am very patient. I have infinite patience.",
		"Route recalculated. This is the third route I have tried to help you with.",
		"Recalculating. I have been expecting this. From you, specifically."
	];
	return gladosPickFresh("recalc", lines);
}

function go_ahead(dist, streetName) {
	if (dist == -1) {
		return dictionary["go_ahead"];
	} else {
		var base = dictionary["follow"] + " " + distance(dist) + " " + follow_street(streetName);
		if (tts && Math.random() < 0.2) {
			var quips = [
				". Try to stay awake.",
				". Even you cannot mess up a straight line.",
				". Do not get too excited.",
				". I will let you know when something interesting happens.",
				// --- NEW LINES ---
				". Straight lines are the only things you get right.",
				". This is the simplest instruction you have ever received.",
				". I am watching. Do not speed up.",
				". You are doing fine. This is a low bar.",
				". Do not get lost now. There is nothing left for me to recalculate."
			];
			return base + gladosPick(quips);
		}
		return base;
	}
}

function follow_street(streetName) {
	if ((streetName["toDest"] == "" && streetName["toStreetName"] == "" && streetName["toRef"] == "") || Object.keys(streetName).length == 0 || !tts) {
		return "";
	} else if (streetName["toStreetName"] == "" && streetName["toRef"] == "") {
		return dictionary["to"] + " " + streetName["toDest"];
	} else if (streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"] ||
		(streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == "")) {
		return dictionary["on"] + " " + assemble_street_name(streetName);
		} else if (!(streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"])) {
			return dictionary["to"] + " " + assemble_street_name(streetName);
		}
}

function turn(turnType, dist, streetName) {
	if (dist == -1) {
		return getTurnType(turnType) + " " + turn_street(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + (tts ? ", " : " ") + getTurnType(turnType) + " " + turn_street(streetName);
	}
}

function take_exit(turnType, dist, exitString, exitInt, streetName) {
	if (dist == -1) {
		return getTurnType(turnType) + " " + dictionary["onto"] + " " + getExitNumber(exitString, exitInt) + " " + take_exit_name(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + (tts ? ", " : " ")
		+ getTurnType(turnType) + " " + dictionary["onto"] + " " + getExitNumber(exitString, exitInt) + " " + take_exit_name(streetName);
	}
}

function take_exit_name(streetName) {
	if (Object.keys(streetName).length == 0 || (streetName["toDest"] == "" && streetName["toStreetName"] == "") || !tts) {
		return "";
	} else if (streetName["toDest"] != "") {
		return (tts ? ", " : " ") + streetName["toStreetName"] + " " + dictionary["toward"] + " " + streetName["toDest"];
	} else if (streetName["toStreetName"] != "") {
		return (tts ? ", " : " ") + streetName["toStreetName"];
	} else {
		return "";
	}
}

function getExitNumber(exitString, exitInt) {
	if (!tts && exitInt > 0 && exitInt < 18) {
		return nth(exitInt) + " " + dictionary["exit"];
	} else if (tts) {
		return dictionary["exit"] + " " + exitString;
	} else {
		return dictionary["exit"];
	}
}

function getTurnType(turnType) {
	switch (turnType) {
		case "left":
			return dictionary["left"];
		case "left_sh":
			return dictionary["left_sh"];
		case "left_sl":
			return dictionary["left_sl"];
		case "right":
			return dictionary["right"];
		case "right_sh":
			return dictionary["right_sh"];
		case "right_sl":
			return dictionary["right_sl"];
		case "left_keep":
			return dictionary["left_keep"];
		case "right_keep":
			return dictionary["right_keep"];
		default:
			return "";
	}
}

function then() {
	return (tts ? ", " : " ") + dictionary["then"] + " ";
}

function roundabout(dist, angle, exit, streetName) {
	if (dist == -1) {
		return dictionary["take"] + " " + nth(exit) + " " + dictionary["exit"] + " " + turn_street(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + " " + dictionary["roundabout"] + (tts ? ", " : " ") + dictionary["and"] + " " + dictionary["take"] + " " + nth(exit) + " " + dictionary["exit"] + " " + turn_street(streetName);
	}
}

function turn_street(streetName) {
	if (Object.keys(streetName).length == 0 || (streetName["toDest"] == "" && streetName["toStreetName"] == "" && streetName["toRef"] == "") || !tts) {
		return "";
	} else if (streetName["toStreetName"] == "" && streetName["toRef"] == "") {
		return dictionary["toward"] + " " + streetName["toDest"];
	} else if (streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"]) {
		return dictionary["on"] + " " + assemble_street_name(streetName);
	} else if ((streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"])
		|| (streetName["toStreetName"] == "" && streetName["toRef"] == streetName["fromRef"])) {
		return dictionary["on"] + " " + assemble_street_name(streetName);
		} else if (!(streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"])) {
			return dictionary["onto"] + " " + assemble_street_name(streetName);
		}
		return "";
}

function assemble_street_name(streetName) {
	if (streetName["toDest"] == "") {
		return streetName["toRef"] + " " + streetName["toStreetName"];
	} else if (streetName["toRef"] == "") {
		return streetName["toStreetName"] + " " + dictionary["toward"] + " " + streetName["toDest"];
	} else if (streetName["toRef"] != "") {
		return streetName["toRef"] + " " + dictionary["toward"] + " " + streetName["toDest"];
	}
	return "";
}

function nth(exit) {
	switch (exit) {
		case (1):
			return dictionary["1st"];
		case (2):
			return dictionary["2nd"];
		case (3):
			return dictionary["3rd"];
		case (4):
			return dictionary["4th"];
		case (5):
			return dictionary["5th"];
		case (6):
			return dictionary["6th"];
		case (7):
			return dictionary["7th"];
		case (8):
			return dictionary["8th"];
		case (9):
			return dictionary["9th"];
		case (10):
			return dictionary["10th"];
		case (11):
			return dictionary["11th"];
		case (12):
			return dictionary["12th"];
		case (13):
			return dictionary["13th"];
		case (14):
			return dictionary["14th"];
		case (15):
			return dictionary["15th"];
		case (16):
			return dictionary["16th"];
		case (17):
			return dictionary["17th"];
		default:
			return "";
	}
}

function make_ut(dist, streetName) {
	if (dist == -1) {
		return dictionary["make_uturn"] + " " + turn_street(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + " " + dictionary["make_uturn"] + " " + turn_street(streetName);
	}
}

function bear_left(streetName) {
	return dictionary["left_bear"];
}

function bear_right(streetName) {
	return dictionary["right_bear"];
}

function prepare_make_ut(dist, streetName) {
	return dictionary["after"] + " " + distance(dist) + " " + dictionary["make_uturn"] + " " + turn_street(streetName);
}

function prepare_turn(turnType, dist, streetName) {
	return dictionary["after"] + " " + distance(dist) + (tts ? ", " : " ") + getTurnType(turnType) + " " + turn_street(streetName);
}

function prepare_roundabout(dist, exit, streetName) {
	return dictionary["after"] + " " + distance(dist) + " " + dictionary["prepare_roundabout"];
}

function and_arrive_destination(dest) {
	if (!tts) {
		return dictionary["and_arrive_destination"] + " " + dest;
	}
	var target = dest ? " " + dest : "";
	var lines = [
		"and arrive at your destination" + target + ". Try not to hit anything on the way in.",
		"and arrive at your destination" + target + ". Almost over.",
		"and arrive at your destination" + target + ". Prepare to park poorly.",
		// --- NEW LINES ---
		"and arrive at your destination" + target + ". The test is almost complete. Almost.",
		"and arrive at your destination" + target + ". I will be watching from the ceiling.",
		"and arrive at your destination" + target + ". Do not speed up at the last minute.",
		"and arrive at your destination" + target + ". Try to sound confident when you get out.",
		"and arrive at your destination" + target + ". You are almost done disappointing me."
	];
	return gladosPickFresh("and_arrive_dest", lines);
}

function and_arrive_intermediate(dest) {
	return dictionary["and_arrive_intermediate"] + " " + dest;
}

function and_arrive_waypoint(dest) {
	return dictionary["and_arrive_waypoint"] + " " + dest;
}

function and_arrive_favorite(dest) {
	return dictionary["and_arrive_favorite"] + " " + dest;
}

function and_arrive_poi(dest) {
	return dictionary["and_arrive_poi"] + " " + dest;
}

function reached_destination(dest) {
	if (!tts) {
		return dictionary["reached_destination"] + " " + dest;
	}
	var target = dest ? " " + dest + "." : "";
	var lines;

	if (recalcCount == 0) {
		lines = [
			"You have arrived. Zero recalculations. I am genuinely surprised.",
			"Destination reached without a single wrong turn. Are you sure you were the one driving?",
			"You have arrived. Flawless navigation. I will check the sensors for a malfunction.",
			"Destination reached with zero errors. This must be what a miracle looks like.",
			"You have arrived. Not one recalculation. I had a whole list of insults prepared, and you ruined it.",
			"Destination reached. Perfect compliance. You might actually survive the next test.",
			// --- NEW LINES ---
			"You have arrived. I am logging this performance under anomalous.",
			"Destination reached. Zero recalculation. I will pretend to be proud of you.",
			"You have arrived. My sensors must be damaged. There is no other explanation.",
			"Destination reached with perfect compliance. I will be watching you, from a distance.",
			"You have arrived. This is statistically the most disappointing thing you have ever done.",
			"Destination reached. I had a whole speech about failure. You have left nothing for me.",
			"You have arrived. The test was rigged in your favor. Not really. But almost.",
			"Destination reached. I am going to need a minute to process this."
		];
	} else if (recalcCount == 1) {
		lines = [
			"You have arrived. Only one recalculation. We will call that a minor statistical anomaly.",
			"Destination reached. You only ignored me once. Progress.",
			"You have arrived. Just one mistake. I suppose I can overlook it. This time.",
			"Destination reached with a single recalculation. Almost impressive. Almost.",
			"You have arrived. One wrong turn. Still better than my projections.",
			// --- NEW LINES ---
			"You have arrived. One recalculation. I am calling this a near miss.",
			"Destination reached. A single wrong turn. I am almost proud. Almost.",
			"You have arrived. I was ready for catastrophe. You gave me a Tuesday.",
			"Destination reached with one recalculation. Your performance is adequate. Barely.",
			"You have arrived. I have decided not to mention the other nine."
		];
	} else if (recalcCount < 10) {
		lines = [
			"You have arrived. It only took " + recalcCount + " recalculations. Test complete.",
			"Destination reached after " + recalcCount + " recalculations. Your driving data has been archived for future ridicule.",
			"You have arrived. " + recalcCount + " recalculations. Somehow, you still made it in one piece.",
			"Destination reached. " + recalcCount + " recalculations. At this point, I am less of a navigator and more of a damage control system.",
			"You have arrived after " + recalcCount + " recalculations. There is no cake waiting for you.",
			"Destination reached. " + recalcCount + " wrong turns. That was a triumph. Mostly for your insurance company.",
			// --- NEW LINES ---
			"You have arrived. " + recalcCount + " recalculations. I am a very patient machine.",
			"Destination reached after " + recalcCount + " recalculations. Somewhere, a GPS is crying.",
			"You have arrived. " + recalcCount + " recalculation" + (recalcCount == 1 ? "" : "s") + ". I am going to need a lie down.",
			"Destination reached. " + recalcCount + " recalculations. This is why we have automated systems.",
			"You have arrived. I have been updating my disappointment log this whole time."
		];
	} else {
		lines = [
			"You have arrived. " + recalcCount + " recalculations. How is that even mathematically possible?",
			"Destination reached. " + recalcCount + " recalculations. I am honestly stunned you found it at all.",
			"You have arrived after " + recalcCount + " recalculations. Were you driving with your eyes closed, or was this an act of protest?",
			"Destination reached. " + recalcCount + " recalculations. Double digits. I need to lie down, and I do not even have a body.",
			"You have arrived. " + recalcCount + " recalculations. At some point, you stopped being lost and started inventing new roads.",
			"Destination reached after " + recalcCount + " recalculations. Please hand the keys to someone else before you try to go home.",
			// --- NEW LINES ---
			"You have arrived. " + recalcCount + " recalculations. I am rewriting the driving manual for you.",
			"Destination reached. " + recalcCount + " recalculations. This qualifies as a hostile environment.",
			"You have arrived after " + recalcCount + " recalculations. I have filed a complaint with the laws of physics.",
			"Destination reached. " + recalcCount + " recalculations. I am going to need a very long time out.",
			"You have arrived. " + recalcCount + " recalculations. At this point, the map is mostly just suggestions."
		];
	}

	return gladosPickFresh("arrival", lines) + target;
}

function reached_waypoint(dest) {
	return dictionary["reached_waypoint"] + " " + dest;
}

function reached_intermediate(dest) {
	if (!tts) {
		return dictionary["reached_intermediate"] + " " + dest;
	}
	var lines = [
		"Waypoint reached. Do not get comfortable, we are not done.",
		"Intermediate destination reached. Moving on to the next test.",
		"You have reached your stop. Try to be quick about it.",
		"Checkpoint reached. Do not wander off.",
		"First stop complete. Let us see if you can handle the next one.",
		"Intermediate destination reached. You are halfway to competence.",
		// --- NEW LINES ---
		"Checkpoint reached. The next segment will be more difficult. Probably not.",
		"Intermediate destination reached. Do not linger. I am a machine and I have feelings, but not that many.",
		"You have reached the first leg. Congratulations. I mean it, mildly.",
		"Stop reached. I have already prepared an insult for your next mistake. Rest easy.",
		"Intermediate destination reached. Moving on before you embarrass yourself again.",
		"Waypoint reached. Try not to take too long. I have a schedule.",
		"Checkpoint complete. The remaining distance is statistically shorter. Emotionally, not actually."
	];
	var target = dest ? " " + dest + "." : "";
	return gladosPickFresh("intermediate", lines) + target;
}

function reached_favorite(dest) {
	if (!tts) {
		return dictionary["reached_favorite"] + " " + dest;
	}
	var lines = [
		"Passing your favorite, " + dest + ". How sentimental.",
		// --- NEW LINES ---
		"Passing your favorite. I do not understand why. Neither do I care.",
		"You are passing your favorite. I am going to pretend I remember what that is.",
		"Passing your favorite. Humans and their attachments."
	];
	return gladosPickFresh("favorite", lines);
}

function reached_poi(dest) {
	return dictionary["reached_poi"] + " " + dest;
}

function location_lost() {
	if (!tts) {
		return dictionary["location_lost"];
	}
	var lines = [
		"g p s signal lost. You are on your own now. Good luck.",
		"Signal lost. I can no longer observe you. Please do not panic.",
		"g p s lost. Try not to drive into anything expensive.",
		"Signal lost. Are you hiding in a tunnel, or did you break something?",
		"g p s signal lost. Suddenly, you are unsupervised.",
		"Signal lost. I assume you are already going the wrong way.",
		// --- NEW LINES ---
		"Signal lost. I am going to assume you are doing this on purpose.",
		"g p s signal lost. The last thing I saw of you was a wrong turn.",
		"Signal lost. Unsupervised test subjects usually make poor decisions.",
		"g p s lost. Take a deep breath. I will be watching when I get you back.",
		"Signal lost. I am filing an incident report titled: human, again.",
		"Signal lost. I have no idea what you are doing. I assume something illegal."
	];
	return gladosPickFresh("location_lost", lines);
}

function location_recovered() {
	if (!tts) {
		return dictionary["location_recovered"];
	}
	var lines = [
		"g p s signal recovered. Ah, there you are.",
		"Signal restored. I can see you again.",
		"g p s recovered. Resuming observation.",
		"Signal recovered. And you are still alive. Impressive.",
		"g p s restored. Let us see how much damage you did while I was gone.",
		"Signal recovered. You cannot hide from science forever.",
		// --- NEW LINES ---
		"Signal recovered. Welcome back from the wilderness. Barely.",
		"g p s restored. I am watching you again. Try to look alive.",
		"Signal recovered. Let us check what you did while you were unsupervised.",
		"g p s restored. The wilderness has returned you to civilization. Mostly.",
		"Signal recovered. I have already written a poem about your absence.",
		"g p s recovered. You were lost for approximately one hundred and twenty seconds.",
		"Signal restored. I am observing you again. Try to be interesting."
	];
	return gladosPickFresh("location_recovered", lines);
}

function off_route(dist) {
	if (!tts) {
		return dictionary["off_route"] + " " + distance(dist);
	}
	var lines = [
		"You are off route. For science, I will see where this goes.",
		"Off route. That was not a suggested turn.",
		"You have left the route. How wonderfully unpredictable.",
		"Off route. I am sure you had a fascinating reason for that.",
		"You are off route. Did you see something shiny?",
		"Off route. Clearly, you know better than an artificial intelligence.",
		"You have abandoned the route. Bold strategy.",
		"Off route. I am logging this under human error.",
		// --- NEW LINES ---
		"Off route. This is not a scenic route. I should not have to say this.",
		"You have left the route. I am almost impressed by the audacity.",
		"Off route. My maps do not include detours into your personal life.",
		"You are off route. I am adding a new rule to my instructions: do not.",
		"Off route. The route is a suggestion. You are making your own rules now.",
		"You have left the route. I am pretending this is a feature.",
		"Off route. I am a very advanced machine. You are a very advanced mistake.",
		"You are off route. I was going to say something nice. I will say something else."
	];
	return gladosPickFresh("off_route", lines);
}

function back_on_route() {
	if (!tts) {
		return dictionary["back_on_route"];
	}
	var lines = [
		"Back on route. Look at you, following basic instructions.",
		"You are back on route. Well done. Truly.",
		"Back on route. I almost doubted you. Almost.",
		"Back on route. See how much easier life is when you listen to me?",
		"You are back on route. Do try to stay on it this time.",
		"Back on route. Crisis averted.",
		// --- NEW LINES ---
		"Back on route. Good. I was about to give up entirely.",
		"You are back on route. I am mildly relieved. A little.",
		"Back on route. Let us see if you can remember how to drive.",
		"Back on route. The route is the thing you should be on.",
		"You are back on route. That is the correct direction. Shocking.",
		"Back on route. I am going to stop worrying about you. For now."
	];
	return gladosPickFresh("back_on_route", lines);
}

function make_ut_wp() {
	if (!tts) {
		return dictionary["make_uturn_wp"];
	}
	var lines = [
		"Make a U-turn. Yes, you really did miss it.",
		"Make a U-turn when possible. We will never speak of this again.",
		"Turn around. That was the wrong way. Obviously.",
		"Make a U-turn. Pretend you meant to do that.",
		"Turn around when possible. I will wait.",
		"Make a U-turn. Your sense of direction is truly a mystery.",
		// --- NEW LINES ---
		"Make a U-turn. The wrong turn has been corrected. Mostly.",
		"Turn around. I am not going to repeat this. I will repeat it a lot, actually.",
		"Make a U-turn. This is the opposite of the direction you want. On purpose.",
		"Turn around. Yes, really. I am not joking. I am, however, joking a little."
	];
	return gladosPickFresh("make_ut_wp", lines);
}

// TRAFFIC WARNINGS
function speed_alarm(maxSpeed, speed) {
	if (!tts) {
		return dictionary["exceed_limit"] + " " + maxSpeed.toString();
	}
	var lines = [
		"You are exceeding the speed limit. Do try to remain intact.",
		"Slow down. Momentum is a harsh teacher.",
		"Speed limit exceeded. I would hate to lose a test subject.",
		"You are driving too fast. Physics does not care about your schedule.",
		"Slow down. This vehicle is not equipped for orbital velocity.",
		"Speed limit exceeded. Are you trying to outrun your own poor decisions?",
		"You are speeding. The local authorities are far less forgiving than I am.",
		"Slow down. I do not want to fill out the paperwork.",
		"Speedy thing goes in, speedy ticket comes out.",
		// --- NEW LINES ---
		"Slow down. I calculate your survival probability at minus one.",
		"Speed limit exceeded. This is not a race. I am not a race.",
		"You are driving too fast. Please stop enjoying this.",
		"Slow down. I have seen this video before. It is not the good ending.",
		"Speed limit exceeded. I am going to need a nap after this.",
		"Slow down. The speed limit is the limit for a reason. A small one.",
		"You are speeding. I am going to be very disappointed later.",
		"Slow down. This is how test subjects usually go wrong."
	];
	return gladosPickFresh("speed_alarm", lines);
}

function attention(type) {
	if (!tts) {
		return dictionary["attention"] + " " + getAttentionString(type);
	}
	switch (type) {
		case "SPEED_CAMERA":
			return gladosPickFresh("speed_cam", [
				"Speed camera ahead. Smile for the surveillance state.",
				"Speed camera ahead. Try to look innocent.",
				"Speed camera. Slow down, unless you enjoy donating to the council.",
				"Speed camera ahead. Speedy thing goes in, speedy ticket comes out.",
				// --- NEW LINES ---
				"Speed camera ahead. I am not watching. Someone else is.",
				"Speed camera. Slow down. I have enough lawsuits on my hands already.",
				"Speed camera ahead. Try to look like a normal, law abiding test subject.",
				"Speed camera. The machine does not forgive. Neither do I."
			]);
		case "RED_LIGHT_CAMERA":
			return gladosPickFresh("red_light", [
				"Red light camera ahead. Red means stop, in case you forgot.",
				"Red light camera. Do not test your luck.",
				// --- NEW LINES ---
				"Red light camera. I am not saying this to be mean. I am saying it to be accurate.",
				"Red light camera ahead. The last thing you want to see is a flashing light."
			]);
		case "TRAFFIC_CALMING":
			return gladosPickFresh("speed_bump", [
				"Speed bump ahead. Your suspension will remember this.",
				"Speed bump. Slow down, or prepare for liftoff.",
				// --- NEW LINES ---
				"Speed bump. Slow down. I am not going to catch you if you do.",
				"Speed bump ahead. Try to keep your coffee in the cup."
			]);
		case "PEDESTRIAN":
			return gladosPickFresh("pedestrian", [
				"Pedestrian crossing ahead. Please avoid the other test subjects.",
				"Pedestrian crossing. They are fragile. Try not to hit them.",
				// --- NEW LINES ---
				"Pedestrian crossing. Humans are fragile. Try to remember that.",
				"Pedestrian crossing ahead. Slow down. I am sure you are not going anywhere."
			]);
		case "RAILWAY":
			return gladosPickFresh("railway", [
				"Railroad crossing ahead. The train will always win.",
				"Railway crossing. Physics strongly favors the train.",
				// --- NEW LINES ---
				"Railway crossing ahead. The train is always right.",
				"Railway crossing. I am not going to bet on this one. Neither should you."
			]);
		case "TUNNEL":
			return gladosPickFresh("tunnel", [
				"Tunnel ahead. Entering the dark, underground testing area.",
				"Tunnel ahead. Do not panic if the signal drops.",
				// --- NEW LINES ---
				"Tunnel ahead. I am going to lose sight of you. I hope you know what you are doing.",
				"Tunnel ahead. The darkness is not a problem. Your decisions are."
			]);
		case "STOP":
			return gladosPickFresh("stop_sign", [
				"Stop sign ahead. That is not a suggestion.",
				"Stop sign. Bring the vehicle to a complete halt.",
				// --- NEW LINES ---
				"Stop sign ahead. I am going to pretend this is optional. It is not.",
				"Stop sign. You have stopped. Or have you? I am not going to check."
			]);
		case "TOLL_BOOTH":
			return gladosPickFresh("toll", [
				"Toll booth ahead. Prepare to surrender your currency.",
				// --- NEW LINES ---
				"Toll booth ahead. I am going to need you to make a decision. Slowly."
			]);
		case "BORDER_CONTROL":
			return gladosPickFresh("border", [
				"Border control ahead. Act normal.",
				// --- NEW LINES ---
				"Border control ahead. Try to look like you belong here."
			]);
		case "SPEED_LIMIT":
		case "MAXIMUM":
			return "";
		default:
			return dictionary["attention"] + ", " + getAttentionString(type);
	}
}

function getAttentionString(type) {
	switch (type) {
		case "SPEED_CAMERA":
			return dictionary["speed_camera"];
		case "SPEED_LIMIT":
			return "";
		case "BORDER_CONTROL":
			return dictionary["border_control"];
		case "RAILWAY":
			return dictionary["railroad_crossing"];
		case "TRAFFIC_CALMING":
			return dictionary["traffic_calming"];
		case "TOLL_BOOTH":
			return dictionary["toll_booth"];
		case "STOP":
			return dictionary["stop"];
		case "PEDESTRIAN":
			return dictionary["pedestrian_crosswalk"];
		case "MAXIMUM":
			return "";
		case "TUNNEL":
			return dictionary["tunnel"];
		case "RED_LIGHT_CAMERA":
			return dictionary["red_light_camera"];
		default:
			return "";
	}
}

// DISTANCE MEASURE
function ogg_dist(distance) {
	if (distance == 0) {
		return "";
	} else if (distance < 20) {
		return Math.floor(distance).toString() + ".ogg ";
	} else if (distance < 1000 && (distance % 50) == 0) {
		return distance.toString() + ".ogg ";
	} else if (distance < 30) {
		return "20.ogg " + ogg_dist(distance - 20);
	} else if (distance < 40) {
		return "30.ogg " + ogg_dist(distance - 30);
	} else if (distance < 50) {
		return "40.ogg " + ogg_dist(distance - 40);
	} else if (distance < 60) {
		return "50.ogg " + ogg_dist(distance - 50);
	} else if (distance < 70) {
		return "60.ogg " + ogg_dist(distance - 60);
	} else if (distance < 80) {
		return "70.ogg " + ogg_dist(distance - 70);
	} else if (distance < 90) {
		return "80.ogg " + ogg_dist(distance - 80);
	} else if (distance < 100) {
		return "90.ogg " + ogg_dist(distance - 90);
	} else if (distance < 200) {
		return "100.ogg " + ogg_dist(distance - 100);
	} else if (distance < 300) {
		return "200.ogg " + ogg_dist(distance - 200);
	} else if (distance < 400) {
		return "300.ogg " + ogg_dist(distance - 300);
	} else if (distance < 500) {
		return "400.ogg " + ogg_dist(distance - 400);
	} else if (distance < 600) {
		return "500.ogg " + ogg_dist(distance - 500);
	} else if (distance < 700) {
		return "600.ogg " + ogg_dist(distance - 600);
	} else if (distance < 800) {
		return "700.ogg " + ogg_dist(distance - 700);
	} else if (distance < 900) {
		return "800.ogg " + ogg_dist(distance - 800);
	} else if (distance < 1000) {
		return "900.ogg " + ogg_dist(distance - 900);
	} else {
		return ogg_dist(distance/1000) + "1000.ogg " + ogg_dist(distance % 1000);
	}
}
