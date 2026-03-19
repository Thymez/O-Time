async function testDelete() {
  try {
    console.log('1. Logging in as admin...');
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@test.com', password: 'password' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log('Login successful. Token acquired.');

    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    console.log('2. Fetching OT records...');
    const now = new Date();
    let otRes = await fetch(`http://localhost:5000/api/ot?month=${now.getMonth()+1}&year=${now.getFullYear()}`, { headers });
    let otData = await otRes.json();
    
    if (otData.length === 0) {
      console.log('No OT records found to delete. creating one...');
      let memberId;
      const memRes = await fetch('http://localhost:5000/api/members', { headers });
      const memData = await memRes.json();
      if (memData.length === 0) {
        const newMem = await fetch('http://localhost:5000/api/members', { 
          method: 'POST', body: JSON.stringify({ name: 'Test Deleter', position: 'Tester' }), headers 
        });
        const memJs = await newMem.json();
        memberId = memJs.id || memJs._id;
      } else {
        memberId = memData[0].id || memData[0]._id;
      }
      
      const newOt = await fetch('http://localhost:5000/api/ot', {
        method: 'POST',
        body: JSON.stringify({
          memberId,
          date: new Date().toISOString(),
          multiplier: 1.5,
          hours: 4
        }),
        headers
      });
      otData = [await newOt.json()];
    }

    const firstRecord = otData[0];
    const recordId = firstRecord._id || firstRecord.id;
    console.log(`3. Found record to delete: ${recordId}`);

    console.log('4. Attempting to delete...');
    const deleteRes = await fetch(`http://localhost:5000/api/ot/${recordId}`, { method: 'DELETE', headers });
    console.log('Delete Response:', deleteRes.status, await deleteRes.json());

    console.log('5. Verifying deletion...');
    const checkRes = await fetch(`http://localhost:5000/api/ot?month=${now.getMonth()+1}&year=${now.getFullYear()}`, { headers });
    const checkData = await checkRes.json();
    const stillExists = checkData.find(r => (r._id || r.id) === recordId);
    if (stillExists) {
      console.log('ERROR: Record STILL exists in the database!');
    } else {
      console.log('SUCCESS: Record is fully deleted from the database.');
    }

  } catch (error) {
    console.error('Script Error:', error);
  }
}

testDelete();
