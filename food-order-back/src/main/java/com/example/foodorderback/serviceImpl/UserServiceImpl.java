package com.example.foodorderback.serviceImpl;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

import com.example.foodorderback.dto.JWTLogin;
import com.example.foodorderback.dto.LoginDTO;
import com.example.foodorderback.dto.PasswordDTO;
import com.example.foodorderback.dto.UserDTO;
import com.example.foodorderback.model.Login;
import com.example.foodorderback.model.Role;
import com.example.foodorderback.model.User;
import com.example.foodorderback.repository.UserRepository;
import com.example.foodorderback.security.JwtUtil;
// import com.example.foodorderback.security.JwtUtil;
import com.example.foodorderback.service.UserService;

@Service
public class UserServiceImpl implements UserService {

    private static final String SUCCESS = "success";
    private static final String FAIL = "fail";
    private static final String DEACTIVATED = "deactivatedUser";

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @Override
    public User findOne(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }

    @Override
    public List<UserDTO> findAllUsers() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.USER)
                .map(UserDTO::new)
                .collect(Collectors.toList());
    }

    @Override
    public List<UserDTO> findAllEmployees() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.EMPLOYEE && !u.isDeleted())
                .map(UserDTO::new)
                .collect(Collectors.toList());
    }

    @Override
    public String saveUser(User user) {
        if (user == null)
            throw new IllegalArgumentException("User cannot be null");
        try {
            user.setRole(Role.USER);
            user.setPassword(encoder.encode(user.getPassword()));
            userRepository.save(user);
            return SUCCESS;
        } catch (Exception e) {
            throw new RuntimeException("Failed to save user", e);
        }
    }

    @Override
    public String saveEmployee(User user) {
        if (user == null)
            throw new IllegalArgumentException("User cannot be null");
        try {
            user.setRole(Role.EMPLOYEE);
            user.setPassword(encoder.encode(user.getPassword()));
            userRepository.save(user);
            return SUCCESS;
        } catch (Exception e) {
            throw new RuntimeException("Failed to save employee", e);
        }
    }

    @Override
    public User delete(User user) {
        if (user == null)
            throw new IllegalArgumentException("Attempt to delete non-existing user.");
        userRepository.delete(user);
        return user;
    }

    @Override
    public User findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    @Override
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        String currentPrincipalName = authentication.getName();
        return userRepository.findByUsername(currentPrincipalName);
    }

    @Override
    public void setCurrentUser(User user) {
        Collection<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority(user.getRole().toString()));

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(user.getUsername(),
                null, authorities);

        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    // ---------------- FIXED: validateUser -----------------
    @Override
    public String validateUser(User user) {
        if (user == null)
            return FAIL;
        if (isBlank(user.getEmail()) || isBlank(user.getFirstName()) || isBlank(user.getLastName())
                || isBlank(user.getUsername()) || isBlank(user.getPhoneNumber()) || isBlank(user.getAddress())
                || isBlank(user.getPassword()) || !user.getEmail().matches("^(.+)@(.+)$")) {
            return "invalid";
        }
        if (!isEmailUnique(user.getEmail()))
            return "emailNotUnique";
        if (findByUsername(user.getUsername()) != null)
            return "usernameNotUnique";
        return "valid";
    }

    // ---------------- FIXED: validateUserUpdate -----------------
    @Override
    public String validateUserUpdate(UserDTO userDTO) {
        if (!isEmailUniqueForUpdate(userDTO.getId(), userDTO.getEmail())) {
            return "emailNotUnique";
        }

        if (!isUsernameUniqueForUpdate(userDTO.getId(), userDTO.getUsername())) {
            return "usernameNotUnique";
        }

        // Optional: Add other validation here if needed
        return "valid";
    }

    @Override
    public String validateEmployeeUpdate(User user) {
        User existingByEmail = userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(user.getId()))
                .filter(u -> u.getEmail().equals(user.getEmail()))
                .findFirst()
                .orElse(null);

        if (existingByEmail != null)
            return "emailNotUnique";

        User existingByUsername = userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(user.getId()))
                .filter(u -> u.getUsername().equals(user.getUsername()))
                .findFirst()
                .orElse(null);

        if (existingByUsername != null)
            return "usernameNotUnique";

        return "valid";
    }

    private boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private boolean isEmailUnique(String email) {
        return userRepository.findAll().stream().noneMatch(u -> email.equals(u.getEmail()));
    }

    private boolean isEmailUniqueForUpdate(Long id, String email) {
        return userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(id))
                .noneMatch(u -> email.equals(u.getEmail()));
    }

    private boolean isUsernameUniqueForUpdate(Long id, String username) {
        return userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(id))
                .noneMatch(u -> username.equals(u.getUsername()));
    }

    @Override
    public String updateUser(UserDTO u) {
        try {
            Optional<User> opt = userRepository.findById(u.getId());
            if (opt.isEmpty())
                return FAIL;
            User user = opt.get();
            user.setFirstName(u.getFirstName());
            user.setLastName(u.getLastName());
            user.setPhoneNumber(u.getPhoneNumber());
            user.setAddress(u.getAddress());
            user.setEmail(u.getEmail());
            userRepository.save(user);
            return SUCCESS;
        } catch (Exception e) {
            throw new RuntimeException("Failed to update user", e);
        }
    }

    @Override
    public String updateEmployee(User u) {
        try {
            Optional<User> opt = userRepository.findById(u.getId());
            if (opt.isEmpty())
                return FAIL;
            User user = opt.get();
            user.setFirstName(u.getFirstName());
            user.setLastName(u.getLastName());
            if (!isBlank(u.getPassword())) {
                user.setPassword(encoder.encode(u.getPassword()));
            }
            user.setPhoneNumber(u.getPhoneNumber());
            user.setAddress(u.getAddress());
            user.setEmail(u.getEmail());
            userRepository.save(user);
            return SUCCESS;
        } catch (Exception e) {
            throw new RuntimeException("Failed to update employee", e);
        }
    }

    @Override
    public String deactivateUser(Long id) {
        try {
            Optional<User> opt = userRepository.findById(id);
            if (opt.isEmpty())
                return FAIL;
            User user = opt.get();
            user.setDeleted(true);
            userRepository.save(user);
            return SUCCESS;
        } catch (Exception e) {
            throw new RuntimeException("Failed to deactivate user", e);
        }
    }

    @Override
    public LoginDTO generateToken(Login login) {
        LoginDTO loginDTO = new LoginDTO();
        User userFromDB = userRepository.findByUsername(login.getUsername());

        System.out.println("Login attempt with username: " + login.getUsername());
        if (userFromDB == null) {
            System.out.println("User not found in DB!");
            loginDTO.setMessage(FAIL);
            return loginDTO;
        }

        System.out.println("Found user in DB: " + userFromDB.getUsername());
        System.out.println("Stored (encoded) password: " + userFromDB.getPassword());

        if (!encoder.matches(login.getPassword(), userFromDB.getPassword())) {
            System.out.println("Password mismatch! Entered: " + login.getPassword());
            loginDTO.setMessage(FAIL);
            return loginDTO;
        }

        if (userFromDB.isDeleted()) {
            loginDTO.setMessage(DEACTIVATED);
            return loginDTO;
        }

        // ✅ Generate JWT if everything is fine
        JWTLogin jwtDetails = new JWTLogin();
        jwtDetails.setRole(userFromDB.getRole().toString());
        jwtDetails.setUsername(userFromDB.getUsername());

        String token = jwtUtil.generateToken(jwtDetails);

        loginDTO.setToken(token);
        loginDTO.setMessage(SUCCESS);

        return loginDTO;
    }

    @Override
    public String isValidLogout() {
        if (getCurrentUser() != null) {
            SecurityContextHolder.clearContext();
            return "valid";
        } else {
            return "invalid";
        }
    }

    @Override
    public String changePassword(PasswordDTO passwordDTO) {
        User loggedUser = getCurrentUser();
        if (loggedUser == null) {
            return FAIL;
        }

        if (!encoder.matches(passwordDTO.getOldPassword(), loggedUser.getPassword())) {
            return FAIL;
        }

        loggedUser.setPassword(encoder.encode(passwordDTO.getNewPassword()));
        userRepository.save(loggedUser);
        return SUCCESS;
    }
}
