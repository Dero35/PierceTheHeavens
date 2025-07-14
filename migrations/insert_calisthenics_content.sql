-- Migration: Insert calisthenics content into vault_entries
-- Description: Add knowledge vault entries from extracted text content

INSERT INTO vault_entries (title, creator, content, category, tags) VALUES

-- Post 1: Progressive Overload in Calisthenics
(
    'Applying Progressive Overload in Calisthenics',
    'Pierce The Heavens Team',
    'Calisthenics, which primarily uses body weight for resistance, can effectively incorporate progressive overload through various methods:

**1. Resistance Band Training**

Adding Resistance Band as Help:
- Use resistance bands to add extra help to bodyweight exercises, such as skills and reps.

Adjusting Band Tension:
- Start with a band that provides moderate resistance and allows you to do a minimum of 6 reps or seconds
- Work with that band until you can do about 12-14 reps
- Then take a lighter band and drop down to 6-8 reps again
- Work yourself up and then repeat

**2. Harder Variations**

Advanced Movements:
- Progress to more challenging variations of exercises
- Example: After mastering regular push-ups, move on to diamond push-ups and archer push-ups
- Also applies to different grips for planche and front lever exercises

Skill-Based Progressions:
- Pull-ups: Progress from standard pull-ups to muscle-ups
- Handstands: Progress from handstand to handstand pushups

**3. Increased Sets**

Volume Increase:
- Begin with a comfortable number of sets for each exercise
- Gradually increase the number of sets over time
- Example: If you start with 2 sets of pull-ups, aim to progress to 3 or 4 sets as your strength improves

**4. Increased Reps**

Repetition Increment:
- Gradually increase the number of repetitions per set
- Example: If you can perform 4 pull-ups per set, aim to increase this number rep by rep until you reach a higher target, like 12-14 reps per set

**5. Extra Weight with Vest or Belt**

Weighted Calisthenics:
- Incorporate weighted vests or belts with attached weights to add extra resistance to your bodyweight exercises
- Start with a light weight and progressively increase the load as your strength improves

Progressive Loading:
- Example: Start with a 5 kg vest for pull-ups and increase the weight by 1-2 kg every few weeks

**6. Time Under Tension (TUT)**

Slow Movements:
- Increase the duration your muscles are under tension by slowing down the eccentric (lowering) and concentric (lifting) phases of the exercise
- Example: Perform a push-up by taking 3 seconds to lower your body and 3 seconds to push back up

Longer Holds:
- Incorporate longer holds for static skills as you get stronger
- Same principle as increasing reps for pull-ups',
    'calisthenics',
    ARRAY['calisthenics', 'progressive-overload', 'strength-training', 'bodyweight', 'resistance-bands', 'weighted-calisthenics']
),

-- Post 2: Creating a Progressive Overload Plan
(
    'Creating a Progressive Overload Plan in Calisthenics',
    'Pierce The Heavens Team',
    'A structured approach to planning progressive overload in calisthenics training.

**1. Set Clear Goals**
- Determine what you want to achieve, whether it''s increased strength, muscle mass, or endurance
- The rep count is important here:
  - Below 5 reps: Pure strength
  - 5-14 reps: Mass/Hypertrophy
  - 14+ reps: Endurance

**2. Assess Current Ability**
- Start with exercises and variations that match your current fitness level

**3. Plan Your Progression**
- Decide which methods of progressive overload you will use and create a structured plan
- Only increase one thing at a time so the jump is smooth

Example 12-Week Progression Plan:
- Week 1-4: Focus on increasing reps and sets
- Week 5-8: Incorporate resistance bands and weighted vests
- Week 9-12: Move on to harder variations and increase time under tension
- Then repeat

**4. Monitor Progress**
- Keep a workout log to track your sets, reps, weights, and any other metrics relevant to your goals

**5. Adjust as Needed**
- Based on your progress, make adjustments to your plan
- If you hit a plateau, try changing the exercises or the method of overload you are using

**Important Note**
Just make sure to not overtrain and listen to your body if you push yourself too hard.',
    'calisthenics',
    ARRAY['calisthenics', 'planning', 'progressive-overload', 'goal-setting', 'training-program', 'periodization']
),

-- Post 3: Recovery and Rest
(
    'Recovery and Rest in Calisthenics Training',
    'Pierce The Heavens Team',
    'Essential recovery strategies for optimal calisthenics performance and injury prevention.

**1. Sleep**

Impact on Recovery:
- Muscle Repair and Growth: Sleep is critical for muscle repair and growth due to the release of growth hormones during deep sleep.
- Improved Function: Improves focus, energy levels, and reduces the risk of injuries.

Implementation:
- Consistent Schedule: Aim for 7-9 hours of sleep per night and maintain a consistent sleep schedule, even on weekends. But of course, some diversion from time to time is fine.
- Sleep Environment: Create a sleep-conducive environment by keeping the room dark, cool, and quiet to lay the foundation for a good sleep.

**2. Nutrition**

Impact on Recovery:
- Fuel for Recovery: Proper nutrition provides the essential nutrients required for muscle repair and energy levels.

Implementation:
- Balanced Diet: Consume a balanced diet rich in protein, carbohydrates, healthy fats, and micronutrients.
- Hydration: Stay well-hydrated to support all bodily functions, including muscle recovery.

**3. Deload Weeks**

Impact on Recovery:
- Prevent Overtraining: Deload weeks help prevent overtraining by allowing the body to recover and adapt to previous training loads.
- Mental Break: Provides a mental break, reducing the risk of burnout.

Implementation:
- Scheduled Deloads: Plan deload weeks every 4-8 weeks, depending on your training intensity and volume.
- Reduced Intensity/Volume: During a deload week, reduce the weight, volume, or intensity of your workouts by 50-60%.

**4. Resting**

Impact on Recovery:
- Muscle Recovery: Rest days allow muscles to repair and grow.
- Energy Restoration: Rest helps restore glycogen levels and overall energy stores.
- Mental Pause: Allow you to have some extra time for other things.

Implementation:
- Regular Rest Days: Incorporate at least 1-2 rest days per week into your training schedule.
- Active Rest: On rest days, engage in light activities like walking or yoga to promote blood flow without pushing your body.

**5. Overtraining**

Impact on Recovery:
- Increased Injury Risk: Overtraining can lead to physical injuries, decreased performance, mental fatigue, and sickness.

Implementation:
- Monitor Training Load: Track your training volume and intensity to avoid excessive strain.
- Listen to Your Body: Pay attention to signs of overtraining, such as persistent fatigue, decreased performance, and mood changes, and adjust your training accordingly.
- Incorporate Variety: Vary your workouts to prevent repetitive strain on the same muscle groups.',
    'recovery',
    ARRAY['recovery', 'rest', 'sleep', 'nutrition', 'deload', 'overtraining', 'calisthenics']
),

-- Post 4: Nutrition Strategies
(
    'Nutrition Strategies for Calisthenics',
    'Pierce The Heavens Team',
    'Comprehensive nutrition guidance for different calisthenics goals and training phases.

**1. Building Mass (Bulking)**

Caloric Surplus:
- Consume more calories than you burn. Aim for a surplus of 300-500 calories per day.

Suitable for Beginners:
- Suitable for many beginners. Will be easier to move on to skills if you build strength and volume for a few months in the beginning. Lower chance of injuries and high level of recovery and energy.

Macronutrient Breakdown:
- Protein: 1.2-2.2 grams per kilogram of body weight to support muscle growth.
- Carbohydrates: 4-7 grams per kilogram of body weight for energy and to replenish glycogen stores.
- Fats: 0.5-1 gram per kilogram of body weight to support hormone production and overall health.

Meal Frequency:
- Eat 4-5 meals per day to ensure a steady supply of nutrients and a higher chance of consuming more calories.

Quality of Food:
- Focus on whole foods such as lean meats, fish, eggs, dairy, whole grains, fruits, and vegetables.

Additional Notes:
- Rather want to increase the carbs and protein than the fat intake. Dirty bulk is not recommended for calisthenics.

**2. Building Strength (Maintain)**

Adequate Calories:
- Ensure you are consuming enough calories to support your training and recovery, which might not be as high as bulking but should prevent a deficit.

Suitable for Intermediate to Advanced:
- This is suitable for intermediate to advanced athletes. Here we focus on building strength but not necessarily adding more volume. High protein intake to fully recover and still a good level of carbs to have energy during workouts.

Macronutrient Breakdown:
- Protein: 1.6-2.2 grams per kilogram of body weight to repair and build muscle tissue.
- Carbohydrates: 3-5 grams per kilogram of body weight to fuel intense workouts and promote recovery.
- Fats: 0.5-1 grams per kilogram of body weight to support overall health and hormone balance.

Timing:
- Prioritize pre- and post-workout nutrition. Consuming carbs and protein before and after workouts can improve performance and recovery.

Hydration:
- Stay well-hydrated as even mild dehydration can impair strength performance.

**3. Losing Weight (Cutting)**

Caloric Deficit:
- Consume fewer calories than you burn. Aim for a deficit of 500-750 calories per day to lose 0.5-1 kg per week.

Suitable for Specific Goals:
- Suitable for people who want to start more static training and get a greater muscle-to-fat ratio. Which will make it way easier in the long run. This also applies to people who want to cut down before competition or achieve peak performance for a short period of time. But not sustainable in the long run if you are pushing the body. Higher chance of injuries and harder to gain strength.
- Also, a boring stage that can be mentally exhausting.

Macronutrient Breakdown:
- Protein: 1.6-2.2 grams per kilogram of body weight to preserve muscle mass during weight loss.
- Carbohydrates: 2-4 grams per kilogram of body weight to provide energy while maintaining a deficit.
- Fats: 0.5-0.7 grams per kilogram of body weight to support hormone function and satiety.

Nutrient-Dense Foods:
- Focus on whole, unprocessed foods that provide essential vitamins and minerals with fewer calories. Add filling food like salad and potatoes with low calories relative to the volume is great for feeling less hunger.

Meal Timing:
- Distribute your meals evenly throughout the day to maintain energy levels and prevent overeating. Also to mentally feel like you eat more than you actually do, adding more water in your day is also a way to lower hunger.

**General Guidelines**
In all cases, it''s important to stay hydrated, avoid excessive intake of processed foods, sugars, and unhealthy fats, and adjust your intake based on your progress and individual responses to the diet. Regularly monitoring your body composition and performance can help in making necessary adjustments.',
    'nutrition',
    ARRAY['nutrition', 'calisthenics', 'bulking', 'cutting', 'macronutrients', 'meal-planning', 'diet-strategies']
);

-- Add comment about the migration
COMMENT ON TABLE vault_entries IS 'Knowledge vault entries including calisthenics training content, nutrition guidance, and workout tips';
