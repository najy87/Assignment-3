const http = require('node:http'); 
const fs = require('node:fs');
const { json } = require('node:stream/consumers');
const server = http.createServer((req,res)=>{
    const {url,method} = req
    // create user 
    // method >> post 
    // url >> user 
    // (Routing) 
    if (method == 'POST' && url == '/user' ){
        let data = "";
        req.on('data',(chunck)=>{
            data += chunck
            console.log(data);
        })
        req.on('end',()=>{
            data = JSON.parse(data)
            let oldData = fs.readFileSync('./users.json',{"encoding":"utf-8"});
            oldData = JSON.parse(oldData)

            const emailExists = oldData.some(user => user.email === data.email)

            if (emailExists) {
             res.writeHead(409, { "content-type": "application/json" })
             return res.end(JSON.stringify({
                message: "Email already exists",
               success: false
            }))
    }
            oldData.push(data)
            oldData= JSON.stringify(oldData)
            fs.writeFileSync('./users.json',oldData)
            res.writeHead(201,{"content-type":"application/json"})
            res.write(JSON.stringify({message:"user added successfully",success:true }))
            res.end();
        })
    } else if (method == 'PATCH' && url.startsWith("/user")){
        const id = url.split('/')[2]
        let data= ""
        req.on('data',(chunck)=>{
            data+=chunck
        })
        req.on('end',()=>{
            let users = fs.readFileSync('./users.json',{"encoding":"utf-8"})
            users = JSON.parse(users)
            const indexUserExist = users.findIndex((ele)=>{
                return ele.id == id 
            })
            if (indexUserExist == -1){
                res.writeHead(404,{"content-type":"application/json"})
                res.end(
                    JSON.stringify({message:"user id not found", success:false}))
                return;
            }
            data = JSON.parse(data);
            Object.assign(users[indexUserExist],data)
            fs.writeFileSync('./users',JSON.stringify(users))
            res.writeHead(200,{"content-type":"application/json"})
            res.end(JSON.stringify({message:"user updated successfully",success:true}))
        })
    }
        
    else if (method === 'DELETE' && url.startsWith('/user/')) {
        const id = url.split('/')[2];

        let users = fs.readFileSync('./users.json', 'utf-8');
        users = JSON.parse(users);

        const indexUserExist = users.findIndex(user => user.id == id);

        if (indexUserExist === -1) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(JSON.stringify({
                message: "User id not found",
                success: false
            }));
        }

        users.splice(indexUserExist, 1);

        fs.writeFileSync('./users.json', JSON.stringify(users));

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            message: "User deleted successfully",
            success: true
        }));
    }

    
    else if (method === 'GET' && url === '/user') {
        let users = fs.readFileSync('./users.json', 'utf-8');
        users = JSON.parse(users);

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            success: true,
            data: users
        }));
    }


    else if (method === 'GET' && url.startsWith('/user/')) {
        const id = url.split('/')[2];

        let users = fs.readFileSync('./users.json', 'utf-8');
        users = JSON.parse(users);
        const user = users.find(user => user.id == id);
        if (!user) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(JSON.stringify({
                message: "User not found",
                success: false
            }));
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
            success: true,
            data: user
        }));
    }

})
const port = 3000; 
server.listen(port,()=>{
    console.log(`the server is running on port ${port}`)
}) 