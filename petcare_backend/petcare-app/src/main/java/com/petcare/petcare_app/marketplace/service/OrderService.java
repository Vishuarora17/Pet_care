package com.petcare.petcare_app.marketplace.service;

import com.petcare.petcare_app.dto.DeliveryAddressRequest;
import com.petcare.petcare_app.entity.User;
import com.petcare.petcare_app.marketplace.entity.Cart;
import com.petcare.petcare_app.marketplace.entity.CartItem;
import com.petcare.petcare_app.marketplace.entity.Order;
import com.petcare.petcare_app.marketplace.entity.OrderItem;
import com.petcare.petcare_app.marketplace.repository.CartRepository;
import com.petcare.petcare_app.marketplace.repository.OrderRepository;
import com.petcare.petcare_app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public Order checkout(User user, DeliveryAddressRequest request) {
        Cart cart = cartRepository.findByUser(user)
                .orElseThrow();

        DeliveryAddressRequest deliveryAddress = resolveDeliveryAddress(user, request);

        Order order = new Order();
        order.setUser(user);
        order.setCreatedAt(LocalDateTime.now());
        order.setStatus("PLACED");
        order.setRecipientName(deliveryAddress.getRecipientName());
        order.setDeliveryPhone(deliveryAddress.getPhoneNumber());
        order.setDeliveryAddressLine1(deliveryAddress.getAddressLine1());
        order.setDeliveryAddressLine2(deliveryAddress.getAddressLine2());
        order.setDeliveryCity(deliveryAddress.getCity());
        order.setDeliveryState(deliveryAddress.getState());
        order.setDeliveryPostalCode(deliveryAddress.getPostalCode());

        List<OrderItem> orderItems = new ArrayList<>();
        double total = 0;

        for (CartItem cartItem : cart.getItems()) {
            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(cartItem.getProduct());
            item.setQuantity(cartItem.getQuantity());
            item.setPrice(cartItem.getProduct().getPrice());

            total += cartItem.getQuantity() * cartItem.getProduct().getPrice();
            orderItems.add(item);
        }

        order.setItems(orderItems);
        order.setTotalPrice(total);

        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        return savedOrder;
    }

    public DeliveryAddressRequest getSavedDeliveryAddress(User user) {
        DeliveryAddressRequest response = new DeliveryAddressRequest();
        response.setRecipientName(user.getName());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setAddressLine1(user.getAddressLine1());
        response.setAddressLine2(user.getAddressLine2());
        response.setCity(user.getCity());
        response.setState(user.getState());
        response.setPostalCode(user.getPostalCode());
        return response;
    }

    public List<Order> getUserOrders(User user) {
        return orderRepository.findByUser(user);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order updateOrderStatus(Long orderId, String newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        order.setStatus(newStatus);
        return orderRepository.save(order);
    }

    private DeliveryAddressRequest resolveDeliveryAddress(User user, DeliveryAddressRequest request) {
        DeliveryAddressRequest resolved = new DeliveryAddressRequest();
        resolved.setRecipientName(hasText(request != null ? request.getRecipientName() : null) ? request.getRecipientName().trim() : user.getName());
        resolved.setPhoneNumber(hasText(request != null ? request.getPhoneNumber() : null) ? request.getPhoneNumber().trim() : user.getPhoneNumber());
        resolved.setAddressLine1(hasText(request != null ? request.getAddressLine1() : null) ? request.getAddressLine1().trim() : user.getAddressLine1());
        resolved.setAddressLine2(hasText(request != null ? request.getAddressLine2() : null) ? request.getAddressLine2().trim() : user.getAddressLine2());
        resolved.setCity(hasText(request != null ? request.getCity() : null) ? request.getCity().trim() : user.getCity());
        resolved.setState(hasText(request != null ? request.getState() : null) ? request.getState().trim() : user.getState());
        resolved.setPostalCode(hasText(request != null ? request.getPostalCode() : null) ? request.getPostalCode().trim() : user.getPostalCode());

        if (!hasText(resolved.getRecipientName())
                || !hasText(resolved.getPhoneNumber())
                || !hasText(resolved.getAddressLine1())
                || !hasText(resolved.getCity())
                || !hasText(resolved.getState())
                || !hasText(resolved.getPostalCode())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivery address is required to place an order");
        }

        user.setPhoneNumber(resolved.getPhoneNumber());
        user.setAddressLine1(resolved.getAddressLine1());
        user.setAddressLine2(resolved.getAddressLine2());
        user.setCity(resolved.getCity());
        user.setState(resolved.getState());
        user.setPostalCode(resolved.getPostalCode());
        userRepository.save(user);

        return resolved;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isBlank();
    }
}
